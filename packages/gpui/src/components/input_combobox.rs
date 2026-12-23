use super::icon::Icon;
use super::input::{
    InputEvent, InputState, Options, Variation, input_affixes, input_options, text_field,
};
use super::input_select::{InputOption, OptionRender, option_renders, ordered};
use super::open::{Layer, OpenProps, open_api};
use super::picker::{
    ListItem, ListView, PickHandler, anchorage, empty_row, list, list_scroll, panel_box,
    popup_under,
};
use crate::core::search;
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use gpui::{
    AnyElement, App, AppContext, Context, ElementId, Entity, IntoElement, MouseButton, RenderOnce, Role,
    SharedString, Subscription, Window, div, prelude::*, px,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Option<SharedString>, &mut Window, &mut App)>;

/// Keeps the text of the box, the highlighted row and the app's handler together, so that typing
/// and keys can reach them from listeners.
struct Model {
    input: Entity<InputState>,
    active: usize,
    has_value: bool,
    label: SharedString,
    layer: Option<Layer>,
    /// The box stays empty while the chosen value is drawn by `render_value`.
    masked: bool,
    on_change: Option<ChangeHandler>,
    seen: Option<Option<SharedString>>,
    _subscription: Subscription,
}

impl Model {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let input = cx.new(|cx| InputState::new(window, cx));
        let subscription = cx.subscribe_in(
            &input,
            window,
            |model: &mut Self, _, event, window, cx| match event {
                InputEvent::Change => model.typed(window, cx),
                InputEvent::Blur => model.blur(window, cx),
                _ => {}
            },
        );

        Self {
            input,
            active: 0,
            has_value: false,
            label: SharedString::default(),
            layer: None,
            masked: false,
            on_change: None,
            seen: None,
            _subscription: subscription,
        }
    }

    fn write(&self, text: SharedString, window: &mut Window, cx: &mut Context<Self>) {
        self.input
            .update(cx, |input, cx| input.set_value(text, window, cx));
    }

    fn typed(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.active = 0;

        if let Some(layer) = self.layer.clone() {
            layer.set(true, window, cx);
        }

        let emptied = self.input.read(cx).value().is_empty();

        if emptied && self.has_value {
            self.has_value = false;
            self.seen = Some(None);
            self.report(None, window, cx);
        }

        cx.notify();
    }

    fn blur(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.write(self.label.clone(), window, cx);

        if let Some(layer) = self.layer.clone() {
            layer.set(false, window, cx);
        }
    }

    fn report(&self, value: Option<SharedString>, window: &mut Window, cx: &mut Context<Self>) {
        if let Some(on_change) = self.on_change.clone() {
            on_change(&value, window, cx);
        }
    }

    fn choose(&mut self, option: &InputOption, window: &mut Window, cx: &mut Context<Self>) {
        if option.disabled {
            return;
        }

        self.label = if self.masked {
            SharedString::default()
        } else {
            option.label.clone()
        };
        self.write(self.label.clone(), window, cx);

        if let Some(layer) = self.layer.clone() {
            layer.set(false, window, cx);
        }

        if self.seen != Some(Some(option.value.clone())) {
            self.has_value = true;
            self.seen = Some(Some(option.value.clone()));
            self.report(Some(option.value.clone()), window, cx);
        }

        cx.notify();
    }

    /// Whether the key was used.
    fn key(
        &mut self,
        key: &str,
        shown: &[usize],
        items: &[InputOption],
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let Some(layer) = self.layer.clone() else {
            return false;
        };
        let is_open = layer.is_open(cx);
        let last = shown.len().saturating_sub(1);

        match key {
            "down" if is_open => self.active = (self.active + 1).min(last),
            "down" => {
                self.active = 0;
                layer.set(true, window, cx);
            }
            "up" => self.active = self.active.saturating_sub(1),
            "enter" if is_open && !shown.is_empty() => {
                if let Some(&index) = shown.get(self.active.min(last)) {
                    self.choose(&items[index], window, cx);
                }
            }
            "escape" if is_open => layer.set(false, window, cx),
            "escape" => self.write(SharedString::default(), window, cx),
            "backspace"
                if self.masked && self.has_value && self.input.read(cx).value().is_empty() =>
            {
                self.has_value = false;
                self.seen = Some(None);
                self.report(None, window, cx);
                cx.notify();

                return false;
            }
            _ => return false,
        }

        cx.notify();

        is_open || matches!(key, "down" | "up")
    }
}

/// A text field that filters a list of options as you type. Matching ignores case and accents
/// and marks the matched part. Down opens, arrows move, Enter picks, Esc closes and then clears
/// the text; leaving the field puts the chosen label back. For a search on a server, filter the
/// options yourself on each change: the list shows what it gets.
#[derive(IntoElement)]
pub struct InputCombobox {
    id: ElementId,
    default_query: Option<SharedString>,
    empty: Option<SharedString>,
    items: Vec<InputOption>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    render_option: Option<OptionRender>,
    render_value: Option<OptionRender>,
    value: Option<SharedString>,
}

impl InputCombobox {
    pub fn new(id: impl Into<ElementId>, options: impl IntoIterator<Item = InputOption>) -> Self {
        Self {
            id: id.into(),
            default_query: None,
            empty: None,
            items: options.into_iter().collect(),
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            render_option: None,
            render_value: None,
            value: None,
        }
    }

    /// The text the box starts with, instead of the label of the chosen option.
    pub fn default_query(mut self, query: impl Into<SharedString>) -> Self {
        self.default_query = Some(query.into());
        self
    }

    /// Sets what the list says when nothing matches. Default "No results".
    pub fn empty(mut self, text: impl Into<SharedString>) -> Self {
        self.empty = Some(text.into());
        self
    }

    /// Runs with the value of the option picked, and with `None` when the text is emptied.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The chosen option, or `None` while nothing is.
    pub fn value(mut self, value: Option<impl Into<SharedString>>) -> Self {
        self.value = value.map(Into::into);
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
    option_renders!();
}

impl RenderOnce for InputCombobox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let model = window.use_keyed_state((self.id.clone(), "model"), cx, Model::new);
        let items = ordered(self.items);
        let selected = self
            .value
            .as_ref()
            .and_then(|value| items.iter().position(|item| item.value == *value));
        let masked = self.render_value.is_some();
        let label = selected
            .filter(|_| !masked)
            .map_or_else(SharedString::default, |index| items[index].label.clone());
        let first = model.read(cx).seen.is_none();

        model.update(cx, |model, cx| {
            model.layer = Some(layer.clone());
            model.on_change = self.on_value_change.clone();
            model.has_value = self.value.is_some();
            model.masked = masked;
            model.label = label.clone();

            if model.seen.as_ref() == Some(&self.value) {
                return;
            }

            model.seen = Some(self.value.clone());

            let text = match (&self.default_query, first) {
                (Some(query), true) => query.clone(),
                _ => label.clone(),
            };

            model.input.update(cx, |input, cx| {
                input.set_value(text, window, cx);
            });
        });

        let input = model.read(cx).input.clone();
        let frozen = self.options.disabled || self.options.locked;
        let query = input.read(cx).value();
        let selected_query = selected.is_some_and(|index| items[index].label == query);
        let shown: Rc<Vec<usize>> = Rc::new(
            items
                .iter()
                .enumerate()
                .filter(|(_, item)| selected_query || item.matches(&query))
                .map(|(index, _)| index)
                .collect(),
        );
        let items = Rc::new(items);
        let anchorage = anchorage(&self.id, window, cx);
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let active = model.read(cx).active.min(shown.len().saturating_sub(1));
            let body = if shown.is_empty() {
                let empty = self
                    .empty
                    .clone()
                    .unwrap_or_else(|| cx.text(Text::ComboboxEmpty));

                empty_row(empty, cx)
            } else {
                let rows = shown
                    .iter()
                    .map(|&index| {
                        let item = &items[index];
                        let is_selected = selected == Some(index);

                        ListItem {
                            mark: search::find(&item.label, &query),
                            selected: is_selected,
                            trailing: is_selected.then_some(IconName::Check),
                            ..ListItem::option(item, self.render_option.clone())
                        }
                    })
                    .collect();
                let pick: PickHandler = {
                    let (model, items, shown) = (model.clone(), items.clone(), shown.clone());

                    Rc::new(move |row, window, cx| {
                        let option = items[shown[row]].clone();

                        model.update(cx, |model, cx| model.choose(&option, window, cx));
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

        let colors = cx.theme().colors.clone();
        let chosen = selected.map(|index| &items[index]);
        let lead = chosen
            .filter(|item| !masked && item.label == query)
            .and_then(|item| item.icon.as_ref())
            .map_or_else(
                || Icon::new(IconName::Search).into_any_element(),
                |icon| icon.render(px(16.0), cx),
            );
        let mut inner = vec![
            div()
                .text_color(colors.ink_muted)
                .child(lead)
                .into_any_element(),
        ];

        if let (Some(render), Some(item), true) = (&self.render_value, chosen, query.is_empty()) {
            // The label names what is drawn, for screen readers: the box itself holds no text.
            inner.push(
                div()
                    .id((self.id.clone(), "value"))
                    .role(Role::Label)
                    .aria_label(item.label.clone())
                    .flex_none()
                    .whitespace_nowrap()
                    .child(render(item, cx))
                    .into_any_element(),
            );
        }
        let surround = {
            let (layer, id, anchorage) = (layer.clone(), self.id.clone(), anchorage.clone());

            move |row: AnyElement| popup_under(&id, row, &anchorage, &layer, panel)
        };
        let mut variation = Variation {
            inner,
            surround: Some(Box::new(surround)),
            ..Variation::default()
        };

        let mut options = self.options;

        if masked && selected.is_some() {
            options.placeholder = None;
        }

        if !frozen {
            let (keys, press) = (model.clone(), layer.clone());
            let (key_items, key_shown) = (items.clone(), shown.clone());

            variation.wrap = Some(Box::new(move |wrapper| {
                wrapper
                    .capture_key_down(move |event, window, cx| {
                        let used = keys.update(cx, |model, cx| {
                            model.key(
                                event.keystroke.key.as_str(),
                                &key_shown,
                                &key_items,
                                window,
                                cx,
                            )
                        });

                        if used {
                            cx.stop_propagation();
                        }
                    })
                    .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                        press.set(true, window, cx);
                    })
            }));
        }

        text_field(self.id, &input, options, variation, window, cx)
    }
}
