use super::icon::Icon;
use super::input::{InputEvent, InputState, Options, Variation, input_options, text_field};
use super::input_select::{InputOption, OptionRender, option_renders, ordered};
use super::open::{Layer, OpenProps, open_api};
use super::picker::{
    ListItem, ListView, PickHandler, anchorage, empty_row, list, list_scroll, panel_box,
    popup_under,
};
use crate::core::search;
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, AppContext, Context, ElementId, Entity, Focusable, FontWeight, InteractiveElement,
    IntoElement, MouseButton, ParentElement, RenderOnce, Role, SharedString,
    StatefulInteractiveElement, Styled, Subscription, Window, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Vec<SharedString>, &mut Window, &mut App)>;

/// A row of the list: an option that is not chosen yet, or the "create" row for the text typed.
#[derive(Clone)]
struct Candidate {
    option: InputOption,
    create: bool,
}

/// Keeps the text of the box, the highlighted row and the app's handler together, so that typing
/// and keys can reach them from listeners.
struct Model {
    input: Entity<InputState>,
    active: usize,
    layer: Option<Layer>,
    on_change: Option<ChangeHandler>,
    values: Vec<SharedString>,
    max: usize,
    _subscription: Subscription,
}

impl Model {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let input = cx.new(|cx| InputState::new(window, cx));
        let subscription = cx.subscribe_in(
            &input,
            window,
            |model: &mut Self, _, event, window, cx| match event {
                InputEvent::Change => {
                    model.active = 0;

                    if let Some(layer) = model.layer.clone() {
                        layer.set(true, window, cx);
                    }

                    cx.notify();
                }
                InputEvent::Blur => {
                    if let Some(layer) = model.layer.clone() {
                        layer.set(false, window, cx);
                    }
                }
                _ => {}
            },
        );

        Self {
            input,
            active: 0,
            layer: None,
            on_change: None,
            values: Vec::new(),
            max: usize::MAX,
            _subscription: subscription,
        }
    }

    fn report(&self, values: Vec<SharedString>, window: &mut Window, cx: &mut Context<Self>) {
        if let Some(on_change) = self.on_change.clone() {
            on_change(&values, window, cx);
        }
    }

    fn add(&mut self, candidate: &Candidate, window: &mut Window, cx: &mut Context<Self>) {
        if candidate.option.disabled || self.values.len() >= self.max {
            return;
        }

        let mut values = self.values.clone();

        values.push(candidate.option.value.clone());
        self.values = values.clone();
        self.active = 0;
        self.input
            .update(cx, |input, cx| input.set_value("", window, cx));
        self.report(values, window, cx);
        cx.notify();
    }

    fn remove(&mut self, value: &SharedString, window: &mut Window, cx: &mut Context<Self>) {
        let values: Vec<SharedString> = self
            .values
            .iter()
            .filter(|item| *item != value)
            .cloned()
            .collect();

        self.values = values.clone();
        self.report(values, window, cx);
        self.input.update(cx, |input, cx| input.focus(window, cx));
        cx.notify();
    }

    /// Whether the key was used.
    fn key(
        &mut self,
        key: &str,
        creatable: bool,
        candidates: &[Candidate],
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let Some(layer) = self.layer.clone() else {
            return false;
        };

        // The remove button of a tag has the focus, and takes its own keys.
        if !self.input.read(cx).focus_handle(cx).is_focused(window) {
            return false;
        }

        let typed = self.input.read(cx).value();
        let is_open = layer.is_open(cx) && self.values.len() < self.max;
        let last = candidates.len().saturating_sub(1);
        let current = candidates.get(self.active.min(last)).cloned();

        match key {
            "down" if is_open => self.active = (self.active + 1).min(last),
            "down" => {
                self.active = 0;
                layer.set(true, window, cx);
            }
            "up" => self.active = self.active.saturating_sub(1),
            "enter" if is_open && current.is_some() => {
                if let Some(candidate) = current {
                    self.add(&candidate, window, cx);
                }
            }
            "enter" if !typed.trim().is_empty() => {}
            "," if creatable && !typed.trim().is_empty() => {
                if let Some(candidate) = candidates
                    .iter()
                    .find(|candidate| candidate.create)
                    .cloned()
                {
                    self.add(&candidate, window, cx);
                }
            }
            "backspace" if typed.is_empty() => {
                if let Some(last) = self.values.last().cloned() {
                    self.remove(&last, window, cx);
                }

                return false;
            }
            "escape" if is_open => layer.set(false, window, cx),
            "escape" if !typed.is_empty() => {
                self.input
                    .update(cx, |input, cx| input.set_value("", window, cx));
            }
            _ => return false,
        }

        cx.notify();

        true
    }
}

/// A field of tags. The chosen values are square tags with a remove button inside the box;
/// typing filters the list, and chosen options leave it. Enter adds the highlighted option,
/// Backspace on an empty field removes the last tag, and Esc closes the list. With `creatable`,
/// Enter or a comma also adds the text typed as a new value.
#[derive(IntoElement)]
pub struct InputMultiSelect {
    id: ElementId,
    creatable: bool,
    empty: Option<SharedString>,
    items: Vec<InputOption>,
    max: Option<usize>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    render_option: Option<OptionRender>,
    render_value: Option<OptionRender>,
    values: Vec<SharedString>,
}

impl InputMultiSelect {
    pub fn new(id: impl Into<ElementId>, options: impl IntoIterator<Item = InputOption>) -> Self {
        Self {
            id: id.into(),
            creatable: false,
            empty: None,
            items: options.into_iter().collect(),
            max: None,
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            render_option: None,
            render_value: None,
            values: Vec::new(),
        }
    }

    /// Adds a `Create "text"` row for text that is not an option yet.
    pub fn creatable(mut self, creatable: bool) -> Self {
        self.creatable = creatable;
        self
    }

    /// Sets what the list says when nothing matches. Default "No results".
    pub fn empty(mut self, text: impl Into<SharedString>) -> Self {
        self.empty = Some(text.into());
        self
    }

    /// The most values that can be chosen. The list stays closed once it is reached.
    pub fn max(mut self, max: usize) -> Self {
        self.max = Some(max);
        self
    }

    /// Runs with all the chosen values after one is added or removed.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the chosen values, in order. A value that is not an option is shown as it is.
    pub fn value(mut self, values: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.values = values.into_iter().map(Into::into).collect();
        self
    }

    input_options!();
    open_api!(open);
    option_renders!();
}

fn candidates(
    items: &[InputOption],
    values: &[SharedString],
    query: &str,
    creatable: bool,
) -> Vec<Candidate> {
    let raw = query.trim();
    let label_of = |value: &SharedString| {
        items
            .iter()
            .find(|item| item.value == *value)
            .map_or_else(|| value.clone(), |item| item.label.clone())
    };
    let mut shown: Vec<Candidate> = items
        .iter()
        .filter(|item| !values.contains(&item.value) && item.matches(raw))
        .map(|item| Candidate {
            option: item.clone(),
            create: false,
        })
        .collect();

    if creatable && !raw.is_empty() {
        let wanted = search::fold(raw);
        let is_option = items
            .iter()
            .any(|item| search::fold(&item.label) == wanted || search::fold(&item.value) == wanted);
        let is_chosen = values
            .iter()
            .any(|value| search::fold(&label_of(value)) == wanted);

        if !is_option && !is_chosen {
            shown.push(Candidate {
                option: InputOption::new(raw.to_string(), raw.to_string()),
                create: true,
            });
        }
    }

    shown
}

fn tag(
    id: &ElementId,
    value: &SharedString,
    text: SharedString,
    content: Option<AnyElement>,
    removable: bool,
    disabled: bool,
    model: &Entity<Model>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let focus = window
        .use_keyed_state((id.clone(), format!("remove-{value}-focus")), cx, |_, cx| {
            cx.focus_handle()
        })
        .read(cx)
        .clone();
    let shows_focus =
        !disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let theme = cx.theme();
    let colors = &theme.colors;
    let remove = model.clone();
    let name = value.clone();
    let label = cx.text_with(Text::MultiSelectRemove, &[("name", &text)]);

    div()
        .flex()
        .flex_none()
        .items_center()
        .gap(px(2.0))
        .max_w_full()
        .h(theme.density.control_height() - px(12.0))
        .pl(px(6.0))
        .pr(if removable { px(2.0) } else { px(6.0) })
        .border_1()
        .border_color(colors.line_strong)
        .bg(colors.surface)
        .text_color(if disabled {
            colors.ink_subtle
        } else {
            colors.ink
        })
        .font_family(tokens::FONT_SANS)
        .font_weight(FontWeight::MEDIUM)
        .text_size(px(13.0))
        .line_height(px(16.0))
        .child(
            div()
                .min_w_0()
                .overflow_hidden()
                .text_ellipsis()
                .whitespace_nowrap()
                .child(content.unwrap_or_else(|| text.into_any_element())),
        )
        .when(removable, |tag| {
            tag.child(
                div()
                    .id((id.clone(), format!("remove-{value}")))
                    .role(Role::Button)
                    .aria_label(label)
                    .relative()
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(px(18.0))
                    .text_color(colors.ink_muted)
                    .when(!disabled, |button| {
                        button
                            .track_focus(&focus.tab_stop(true))
                            .cursor_pointer()
                            .hover(|style| style.bg(colors.surface_pressed).text_color(colors.ink))
                            .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
                            .on_click(move |_, window, cx| {
                                remove.update(cx, |model, cx| model.remove(&name, window, cx));
                            })
                    })
                    .child(Icon::new(IconName::Close).size(px(12.0)))
                    .when(shows_focus, |button| button.child(focus_ring(px(0.0), cx)))
                    .a11y_disabled(disabled),
            )
        })
        .into_any_element()
}

impl RenderOnce for InputMultiSelect {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let model = window.use_keyed_state((self.id.clone(), "model"), cx, Model::new);
        let max = self.max.unwrap_or(usize::MAX);

        model.update(cx, |model, _| {
            model.layer = Some(layer.clone());
            model.on_change = self.on_value_change.clone();
            model.values = self.values.clone();
            model.max = max;
        });

        let input = model.read(cx).input.clone();
        let (disabled, locked) = (self.options.disabled, self.options.locked);
        let frozen = disabled || locked;
        let query = input.read(cx).value();
        let items = ordered(self.items);
        let shown = Rc::new(candidates(
            &items,
            &self.values,
            &query,
            self.creatable,
        ));
        let anchorage = anchorage(&self.id, window, cx);
        let is_full = self.values.len() >= max;
        let panel = (layer.is_open(cx) && !frozen && !is_full).then(|| {
            let active = model.read(cx).active.min(shown.len().saturating_sub(1));
            let body = if shown.is_empty() {
                let empty = self
                    .empty
                    .clone()
                    .unwrap_or_else(|| cx.text(Text::MultiSelectEmpty));

                empty_row(empty, cx)
            } else {
                let rows = shown
                    .iter()
                    .map(|candidate| {
                        if candidate.create {
                            return ListItem {
                                label: cx.text_with(
                                    Text::MultiSelectCreate,
                                    &[("name", &candidate.option.label)],
                                ),
                                trailing: Some(IconName::Add),
                                ..ListItem::default()
                            };
                        }

                        ListItem {
                            mark: search::find(&candidate.option.label, &query),
                            ..ListItem::option(&candidate.option, self.render_option.clone())
                        }
                    })
                    .collect();
                let pick: PickHandler = {
                    let (model, shown) = (model.clone(), shown.clone());

                    Rc::new(move |row, window, cx| {
                        let candidate = shown[row].clone();

                        model.update(cx, |model, cx| model.add(&candidate, window, cx));
                    })
                };
                let hover: PickHandler = {
                    let model = model.clone();

                    Rc::new(move |row, _, cx| {
                        model.update(cx, |model, cx| {
                            model.active = row;
                            cx.notify();
                        });
                    })
                };

                list(
                    ListView {
                        active: Some(active),
                        id: (self.id.clone(), "list").into(),
                        items: Rc::new(rows),
                        on_hover: hover,
                        on_pick: pick,
                        scroll: list_scroll(&self.id, window, cx),
                        show_focus: false,
                    },
                    cx,
                )
            };

            panel_box(&anchorage, &layer, cx)
                .child(body)
                .into_any_element()
        });

        let tags = self
            .values
            .iter()
            .map(|value| {
                let option = items.iter().find(|item| item.value == *value);
                let text = option.map_or_else(|| value.clone(), |item| item.label.clone());
                let content = option.and_then(|item| match (&self.render_value, &item.icon) {
                    (Some(render), _) => Some(render(item, cx)),
                    (None, Some(icon)) => Some(
                        div()
                            .flex()
                            .items_center()
                            .gap(px(2.0))
                            .child(icon.render(px(14.0), cx))
                            .child(text.clone())
                            .into_any_element(),
                    ),
                    (None, None) => None,
                });

                tag(
                    &self.id, value, text, content, !locked, disabled, &model, window, cx,
                )
            })
            .collect();
        let surround = {
            let (layer, id, anchorage) = (layer.clone(), self.id.clone(), anchorage.clone());

            move |row: AnyElement| popup_under(&id, row, &anchorage, &layer, panel)
        };
        let mut options = self.options;

        if !self.values.is_empty() {
            options.placeholder = None;
        }

        let mut variation = Variation {
            wraps: true,
            inner: tags,
            surround: Some(Box::new(surround)),
            ..Variation::default()
        };

        if !frozen {
            let (keys, open) = (model, layer);
            let creatable = self.creatable;

            variation.wrap = Some(Box::new(move |wrapper| {
                wrapper
                    .capture_key_down(move |event, window, cx| {
                        let used = keys.update(cx, |model, cx| {
                            model.key(event.keystroke.key.as_str(), creatable, &shown, window, cx)
                        });

                        if used {
                            cx.stop_propagation();
                        }
                    })
                    .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                        open.set(true, window, cx);
                    })
            }));
        }

        text_field(self.id, &input, options, variation, window, cx)
    }
}
