use super::icon::Icon;
use super::{ActionTone, Size};
use crate::core::hold::{Hold, HoldChange, HoldEnd};
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FocusHandle, FontWeight, IntoElement, MouseButton, RenderOnce,
    Role, SharedString, Subscription, Window, accesskit, div, prelude::*, px, transparent_black,
};
use gpui_base::A11yDisabledExt;
use std::cell::RefCell;
use std::rc::Rc;
use std::time::{Duration, Instant};

pub use crate::core::hold::HoldHow;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum HoldButtonVariant {
    /// Outlined when off.
    #[default]
    Secondary,
    /// No border when off.
    Ghost,
}

type Handler = Rc<dyn Fn(bool, HoldHow, &mut Window, &mut App)>;

/// A button that you tap to latch on or off, or hold to keep on only while pressed: push to
/// talk, hold to record.
///
/// It turns on at once when pressed, so a push to talk never loses the first word. A release
/// before `hold_threshold` leaves it on as a latch. A later release turns it off, after
/// `release_delay`. Pressing a latched button turns it off on release. Space and Enter follow
/// the same rules, and losing focus ends a hold. The app owns `pressed`.
#[derive(IntoElement)]
pub struct HoldButton {
    id: ElementId,
    disabled: bool,
    hold_threshold: f64,
    icon: Option<IconName>,
    icon_only: bool,
    label: SharedString,
    on_pressed_change: Option<Handler>,
    pressed: bool,
    pressed_icon: Option<IconName>,
    release_delay: f64,
    size: Size,
    tone: ActionTone,
    variant: HoldButtonVariant,
}

impl HoldButton {
    /// `label` is the text of the button, and its accessible name when it is icon only.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            hold_threshold: 300.0,
            icon: None,
            icon_only: false,
            label: label.into(),
            on_pressed_change: None,
            pressed: false,
            pressed_icon: None,
            release_delay: 0.0,
            size: Size::default(),
            tone: ActionTone::default(),
            variant: HoldButtonVariant::default(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Sets how long in ms a press may last and still count as a tap. Default 300.
    pub fn hold_threshold(mut self, milliseconds: f64) -> Self {
        self.hold_threshold = milliseconds;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Draws a square button with the icon only.
    pub fn icon_only(mut self, icon_only: bool) -> Self {
        self.icon_only = icon_only;
        self
    }

    /// Gets the new state and why it changed.
    pub fn on_pressed_change(
        mut self,
        handler: impl Fn(bool, HoldHow, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_pressed_change = Some(Rc::new(handler));
        self
    }

    pub fn pressed(mut self, pressed: bool) -> Self {
        self.pressed = pressed;
        self
    }

    /// Shows this icon instead of [`icon`](Self::icon) while the button is pressed.
    pub fn pressed_icon(mut self, icon: IconName) -> Self {
        self.pressed_icon = Some(icon);
        self
    }

    /// Sets how long in ms to keep the button on after the end of a hold, so the end of a word is
    /// not clipped. Default 0.
    pub fn release_delay(mut self, milliseconds: f64) -> Self {
        self.release_delay = milliseconds;
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    pub fn variant(mut self, variant: HoldButtonVariant) -> Self {
        self.variant = variant;
        self
    }
}

struct Press {
    hold: Hold,
    handler: Option<Handler>,
}

struct Model {
    focus: FocusHandle,
    press: Rc<RefCell<Press>>,
    started: Instant,
    _blur: Subscription,
    _deactivation: Subscription,
}

struct Rules {
    press: Rc<RefCell<Press>>,
    started: Instant,
    pressed: bool,
    threshold: f64,
    delay: f64,
}

impl Rules {
    fn now(&self) -> f64 {
        self.started.elapsed().as_secs_f64() * 1000.0
    }

    fn start(&self, window: &mut Window, cx: &mut App) {
        let change = self.press.borrow_mut().hold.start(self.pressed, self.now());

        if let Some(change) = change {
            report(&self.press, change, window, cx);
        }
    }

    fn end(&self, is_cancel: bool, window: &mut Window, cx: &mut App) {
        let end =
            self.press
                .borrow_mut()
                .hold
                .end(is_cancel, self.now(), self.threshold, self.delay);

        match end {
            HoldEnd::Nothing => {}
            HoldEnd::Change(change) => report(&self.press, change, window, cx),
            HoldEnd::After(change) => {
                let (press, delay) = (self.press.clone(), self.delay);

                window
                    .spawn(cx, async move |cx| {
                        cx.background_executor()
                            .timer(Duration::from_secs_f64(delay / 1000.0))
                            .await;
                        cx.update(|window, cx| {
                            if press.borrow_mut().hold.finish_wait() {
                                report(&press, change, window, cx);
                            }
                        })
                        .ok();
                    })
                    .detach();
            }
        }
    }
}

/// The press was lost: focus left the button or the window went inactive.
fn cancel(press: &Rc<RefCell<Press>>, window: &mut Window, cx: &mut App) {
    let end = press.borrow_mut().hold.end(true, 0.0, 0.0, 0.0);

    if let HoldEnd::Change(change) = end {
        report(press, change, window, cx);
    }
}

fn report(press: &Rc<RefCell<Press>>, change: HoldChange, window: &mut Window, cx: &mut App) {
    let handler = press.borrow().handler.clone();

    if let Some(handler) = handler {
        handler(change.pressed, change.how, window, cx);
    }
}

impl RenderOnce for HoldButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let model = window.use_keyed_state(self.id.clone(), cx, |window, cx| {
            let focus = cx.focus_handle();
            let press = Rc::new(RefCell::new(Press {
                hold: Hold::default(),
                handler: None,
            }));
            let lost = press.clone();
            let blur = window.on_focus_out(&focus, cx, move |_, window, cx| {
                cancel(&lost, window, cx);
            });
            let inactive = press.clone();
            let deactivation = cx.observe_window_activation(window, move |_, window, cx| {
                if !window.is_window_active() {
                    cancel(&inactive, window, cx);
                }
            });
            let removed = press.clone();

            cx.on_release_in(window, move |_, window, cx| {
                let change = removed.borrow_mut().hold.abandon();

                if let Some(change) = change {
                    report(&removed, change, window, cx);
                }
            })
            .detach();

            Model {
                focus,
                press,
                started: Instant::now(),
                _blur: blur,
                _deactivation: deactivation,
            }
        });
        let (focus, press, started) = {
            let model = model.read(cx);

            (model.focus.clone(), model.press.clone(), model.started)
        };
        press.borrow_mut().handler = self.on_pressed_change.clone();

        let rules = Rc::new(Rules {
            press: press.clone(),
            started,
            pressed: self.pressed,
            threshold: self.hold_threshold,
            delay: self.release_delay,
        });
        let theme = cx.theme();
        let (colors, density) = (theme.colors.clone(), theme.density);
        let (height, padding, text_size) = match self.size {
            Size::Sm => (tokens::CONTROL_SM, px(10.0), px(13.0)),
            Size::Md => (
                density.control_height(),
                density.control_padding(),
                density.text_size(),
            ),
            Size::Lg => (tokens::CONTROL_LG, px(16.0), density.text_size()),
        };
        let is_enabled = !self.disabled;
        let shows_focus =
            is_enabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let danger = self.tone == ActionTone::Danger;
        let (background, border, text, hover, active) = match (self.pressed, danger) {
            (true, false) => (
                colors.primary,
                colors.primary,
                colors.on_primary,
                colors.primary_hover,
                colors.primary_hover,
            ),
            (true, true) => (
                colors.danger,
                colors.danger,
                colors.on_danger,
                colors.danger_hover,
                colors.danger_hover,
            ),
            (false, false) => match self.variant {
                HoldButtonVariant::Secondary => (
                    colors.bg,
                    colors.line_strong,
                    colors.ink,
                    colors.surface_hover,
                    colors.surface_pressed,
                ),
                HoldButtonVariant::Ghost => (
                    transparent_black(),
                    transparent_black(),
                    colors.ink,
                    colors.surface_hover,
                    colors.surface_pressed,
                ),
            },
            (false, true) => match self.variant {
                HoldButtonVariant::Secondary => (
                    colors.bg,
                    colors.danger,
                    colors.danger,
                    colors.surface_hover,
                    colors.surface_pressed,
                ),
                HoldButtonVariant::Ghost => (
                    transparent_black(),
                    transparent_black(),
                    colors.danger,
                    colors.surface_hover,
                    colors.surface_pressed,
                ),
            },
        };
        let is_solid = self.pressed;
        let shown_icon = if self.pressed {
            self.pressed_icon.or(self.icon)
        } else {
            self.icon
        };
        let help = cx.text(Text::HoldHelp);

        if !is_enabled && press.borrow().hold.is_down() {
            let lost = press.clone();

            window.defer(cx, move |window, cx| cancel(&lost, window, cx));
        }

        let (on_down, on_up, on_out) = (rules.clone(), rules.clone(), rules.clone());
        let (key_down, key_up) = (rules.clone(), rules.clone());

        let button = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(self.label.clone())
            .aria_description(help)
            .aria_toggled(if self.pressed {
                accesskit::Toggled::True
            } else {
                accesskit::Toggled::False
            })
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(tokens::SPACE_2)
            .h(height)
            .when(self.icon_only, |button| button.w(height))
            .when(!self.icon_only, |button| button.px(padding))
            .border_1()
            .border_color(border)
            .bg(background)
            .text_color(text)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .line_height(text_size)
            .whitespace_nowrap()
            .when(is_enabled, |button| {
                let button = button
                    .track_focus(&focus.clone().tab_stop(true))
                    .cursor(CursorStyle::PointingHand);

                button
                    .hover(move |style| {
                        style
                            .bg(hover)
                            .border_color(if is_solid { hover } else { border })
                    })
                    .active(move |style| style.bg(active))
                    .on_mouse_down(MouseButton::Left, {
                        let focus = focus.clone();

                        move |_, window, cx| {
                            window.focus(&focus, cx);
                            on_down.start(window, cx);
                        }
                    })
                    .on_mouse_up(MouseButton::Left, move |_, window, cx| {
                        on_up.end(false, window, cx);
                    })
                    .on_mouse_up_out(MouseButton::Left, move |_, window, cx| {
                        on_out.end(false, window, cx);
                    })
                    .on_key_down(move |event, window, cx| {
                        let key = event.keystroke.key.as_str();

                        if key == "space" || key == "enter" {
                            window.prevent_default();
                            cx.stop_propagation();

                            if !event.is_held {
                                key_down.start(window, cx);
                            }
                        }
                    })
                    .on_key_up(move |event, window, cx| {
                        let key = event.keystroke.key.as_str();

                        if key == "space" || key == "enter" {
                            window.prevent_default();
                            key_up.end(false, window, cx);
                        }
                    })
            })
            .when(!is_enabled, |button| {
                button
                    .opacity(0.45)
                    .cursor(CursorStyle::OperationNotAllowed)
            })
            .children(shown_icon.map(Icon::new))
            .when(!self.icon_only, |button| button.child(self.label))
            .when(shows_focus, |button| button.child(focus_ring(px(1.0), cx)))
            .a11y_disabled(!is_enabled);

        button
    }
}
