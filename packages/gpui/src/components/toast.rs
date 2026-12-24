use super::button::{Button, ButtonVariant};
use super::icon::Icon;
use super::icon_button::IconButton;
use super::motion::{Enter, animate};
use super::{Size, Tone};
use crate::icon_name::IconName;
use crate::shared::{floating, pointer_tracker};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Context, FocusHandle, FontWeight, Global, IntoElement, MouseButton, Render, Role, SharedString, Task, Window, div,
    prelude::*, px,
};
use gpui_base::RootPlugin;
use std::rc::Rc;
use std::time::{Duration, Instant};

const DURATION: Duration = Duration::from_millis(5000);
const LIMIT: usize = 3;

/// Names a toast for [`Toast::close`].
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct ToastId(u64);

/// A short message that appears in the corner and goes away by itself. Show it with [`Toast::show`].
pub struct Toast {
    title: SharedString,
    action: Option<(SharedString, Rc<dyn Fn(&mut Window, &mut App)>)>,
    description: Option<SharedString>,
    duration: Option<Duration>,
    on_close: Option<Rc<dyn Fn(&mut App)>>,
    tone: Tone,
}

impl Toast {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            action: None,
            description: None,
            duration: Some(DURATION),
            on_close: None,
            tone: Tone::Neutral,
        }
    }

    /// Sets a button for one next step, such as Undo. The toast closes after it runs.
    pub fn action(
        mut self,
        label: impl Into<SharedString>,
        handler: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        self.action = Some((label.into(), Rc::new(handler)));
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Sets how long it stays. Default 5 seconds.
    pub fn duration(mut self, duration: Duration) -> Self {
        self.duration = Some(duration);
        self
    }

    /// Runs once when it closes, whether the user, the timeout, [`Toast::close`] or a newer toast
    /// closed it. It runs after the current update, so it can update the entity that closed the toast.
    pub fn on_close(mut self, handler: impl Fn(&mut App) + 'static) -> Self {
        self.on_close = Some(Rc::new(handler));
        self
    }

    /// Keeps it until the user or the app closes it.
    pub fn persistent(mut self) -> Self {
        self.duration = None;
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Shows a toast and returns its id. It can be called from anywhere with an `App`, and needs
    /// [`crate::init`] to have run so the window shows it.
    pub fn show(cx: &mut App, toast: impl Into<Self>) -> ToastId {
        let toast = toast.into();
        let state = cx.default_global::<Toasts>();

        state.next += 1;

        let id = ToastId(state.next);
        let is_held = state.is_held;
        let left = toast.duration;
        let started = cx.background_executor().now();
        let timer = left
            .filter(|_| !is_held)
            .map(|left| closing_timer(id, left, cx));
        let pushed_out = cx.update_global(|state: &mut Toasts, _| {
            state.entries.push(Entry {
                id,
                left,
                started,
                timer,
                toast,
            });

            let extra = state.entries.len().saturating_sub(LIMIT);

            state.entries.drain(..extra).collect::<Vec<_>>()
        });

        for entry in pushed_out {
            entry.closed(cx);
        }

        id
    }

    /// Closes a toast. It does nothing when the toast is already closed.
    pub fn close(cx: &mut App, id: ToastId) {
        let gone = cx.update_global(|state: &mut Toasts, _| {
            let index = state.entries.iter().position(|entry| entry.id == id)?;

            Some(state.entries.remove(index))
        });

        if let Some(entry) = gone {
            entry.closed(cx);
        }
    }
}

impl From<&str> for Toast {
    fn from(title: &str) -> Self {
        Self::new(title.to_string())
    }
}

struct Entry {
    id: ToastId,
    /// The time it has left, counted from `started`. `None` when it is persistent.
    left: Option<Duration>,
    started: Instant,
    timer: Option<Task<()>>,
    toast: Toast,
}

impl Entry {
    /// The entity that `on_close` updates may be the one being updated now, so it waits.
    fn closed(self, cx: &mut App) {
        if let Some(on_close) = self.toast.on_close {
            cx.defer(move |cx| on_close(cx));
        }
    }
}

#[derive(Default)]
struct Toasts {
    next: u64,
    entries: Vec<Entry>,
    is_held: bool,
}

impl Global for Toasts {}

fn closing_timer(id: ToastId, left: Duration, cx: &App) -> Task<()> {
    cx.spawn(async move |cx| {
        cx.background_executor().timer(left).await;
        cx.update(|cx| Toast::close(cx, id));
    })
}

/// Stops the time of every toast while someone reads or uses one, and goes on with what was left.
fn hold(is_held: bool, cx: &mut App) {
    let now = cx.background_executor().now();

    cx.update_global(|state: &mut Toasts, cx| {
        state.is_held = is_held;

        for entry in &mut state.entries {
            let Some(left) = entry.left else {
                continue;
            };

            if is_held {
                entry.left = Some(left.saturating_sub(now.duration_since(entry.started)));
                entry.timer = None;
            } else {
                entry.started = now;
                entry.timer = Some(closing_timer(entry.id, left, cx));
            }
        }
    });
}

/// The corner of the window where toasts show. [`crate::init`] adds it to every window.
pub(crate) struct Toaster {
    focus: FocusHandle,
    hovered: Option<ToastId>,
}

impl Toaster {
    pub(crate) fn build(_window: &mut Window, cx: &mut Context<Self>) -> Self {
        cx.observe_global::<Toasts>(|_, cx| cx.notify()).detach();

        Self {
            focus: cx.focus_handle(),
            hovered: None,
        }
    }
}

impl RootPlugin for Toaster {
    fn has_open_layers(&self, cx: &App) -> bool {
        cx.try_global::<Toasts>()
            .is_some_and(|state| !state.entries.is_empty())
    }
}

impl Render for Toaster {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let region = cx.text(Text::ToastRegion);
        let dismiss_label = cx.text(Text::ToastDismiss);
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let width = px(360.0).min(window.viewport_size().width - px(32.0));
        let mut stack = div()
            .flex()
            .flex_col()
            .items_end()
            .gap(tokens::SPACE_2)
            .track_focus(&self.focus);

        let entries = match cx.try_global::<Toasts>() {
            Some(state) => state
                .entries
                .iter()
                .map(|entry| {
                    (
                        entry.id,
                        entry.toast.title.clone(),
                        entry.toast.description.clone(),
                        entry.toast.tone,
                        entry.toast.action.clone(),
                    )
                })
                .collect::<Vec<_>>(),
            None => Vec::new(),
        };

        // A toast that closes under the pointer sends no end of its hover.
        if !entries.iter().any(|entry| Some(entry.0) == self.hovered) {
            self.hovered = None;
        }

        let is_held = !entries.is_empty()
            && (self.hovered.is_some() || self.focus.contains_focused(window, cx));

        // Only on a change: writing the global draws the toasts again.
        if cx.try_global::<Toasts>().is_some_and(|state| state.is_held != is_held) {
            cx.defer(move |cx| hold(is_held, cx));
        }

        for (id, title, description, tone, action) in entries {
            let (icon, icon_color) = match tone {
                Tone::Neutral => (None, colors.ink),
                Tone::Info => (Some(IconName::Info), colors.info),
                Tone::Success => (Some(IconName::CheckCircle), colors.success),
                Tone::Warning => (Some(IconName::Warning), colors.warning),
                Tone::Danger => (Some(IconName::Error), colors.danger),
            };
            let button_height = tokens::CONTROL_SM;
            let role = if tone == Tone::Danger {
                Role::Alert
            } else {
                Role::Status
            };
            let toast_id = ("toast", id.0);

            let toast = floating(cx)
                .id(toast_id)
                .role(role)
                .on_hover(cx.listener(move |toaster, is_hovered: &bool, _, cx| {
                    if *is_hovered {
                        toaster.hovered = Some(id);
                    } else if toaster.hovered == Some(id) {
                        toaster.hovered = None;
                    }

                    cx.notify();
                }))
                // A press on the text must not take the focus from the page.
                .on_mouse_down(MouseButton::Left, |_, window, _| window.prevent_default())
                .flex()
                .items_start()
                .gap(tokens::SPACE_3)
                .w(width)
                .py(tokens::SPACE_3)
                .pl(tokens::SPACE_4)
                .pr(tokens::SPACE_3)
                .text_size(density.text_size())
                .line_height(density.line_height())
                .children(icon.map(|icon| {
                    div()
                        .mt((button_height - px(16.0)) / 2.0)
                        .text_color(icon_color)
                        .child(Icon::new(icon))
                }))
                .child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .pt((button_height - density.line_height()) / 2.0)
                        .child(div().font_weight(FontWeight::SEMIBOLD).child(title))
                        .children(description.map(|description| {
                            div().text_color(colors.ink_muted).child(description)
                        })),
                )
                .children(action.map(|(label, handler)| {
                    Button::new(("toast-action", id.0), label)
                        .size(Size::Sm)
                        .on_click(move |_, window, cx| {
                            handler(window, cx);
                            Toast::close(cx, id);
                        })
                }))
                .child(
                    IconButton::new(
                        ("toast-dismiss", id.0),
                        dismiss_label.clone(),
                        IconName::Close,
                    )
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .on_click(move |_, _, cx| Toast::close(cx, id)),
                );
            stack = stack.child(animate(toast, ("toast-enter", id.0), Enter::POP, cx));
        }

        div()
            .id("toaster")
            .role(Role::Region)
            .aria_label(region)
            .absolute()
            .right_0()
            .bottom_0()
            .p(tokens::SPACE_4)
            .child(pointer_tracker())
            .child(stack)
    }
}
