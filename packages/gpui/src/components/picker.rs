//! The box and floating panel shared by the select, date, time, colour and combobox inputs.

use super::icon::Icon;
use super::input::{AffixButton, Chrome, Metrics, Options, addon};
use super::open::Layer;
use super::popup::Popup;
use crate::icon_name::IconName;
use crate::shared::{floating, tabular};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    Anchor, AnyElement, App, Bounds, Div, ElementId, Entity, FocusHandle, FontWeight, Hsla,
    InteractiveElement, IntoElement, ParentElement, Pixels, Role, ScrollStrategy, SharedString,
    StatefulInteractiveElement, Styled, UniformListScrollHandle, Window, canvas, div, prelude::*,
    px, uniform_list,
};
use gpui_base::A11yDisabledExt;
use std::cell::Cell;
use std::ops::Range;
use std::rc::Rc;

pub(crate) type Handler = Rc<dyn Fn(&mut Window, &mut App)>;
pub(crate) type PickHandler = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// The tallest a list gets before it scrolls, as `.gds-list`.
const LIST_MAX_HEIGHT: Pixels = px(240.0);

/// Keys that open a picker from its box. A list also opens with Up.
pub(crate) const OPEN_KEYS: &[&str] = &["enter", "space", "down"];

/// What the box of a picker shows on the left.
pub(crate) enum Face {
    Custom(AnyElement),
    Mono(SharedString),
    MonoPlaceholder(SharedString),
    Placeholder(SharedString),
    Tabular(SharedString),
    Text(SharedString),
}

/// What opens under the box.
pub(crate) struct Panel {
    pub element: AnyElement,
    /// The element inside that takes focus when it opens. A list under a text box leaves the
    /// focus in the box, so it has none.
    pub focus: Option<FocusHandle>,
    /// What takes the focus first, when it is inside `focus`. Default `focus` itself.
    pub start: Option<FocusHandle>,
}

/// Where the box of a picker was drawn last, which a panel needs to be as wide as it and to
/// tell a press on the box from one outside.
pub(crate) type Anchorage = Rc<Cell<Bounds<Pixels>>>;

pub(crate) fn anchorage(id: &ElementId, window: &mut Window, cx: &mut App) -> Anchorage {
    window
        .use_keyed_state((id.clone(), "bounds"), cx, |_, _| {
            Rc::new(Cell::new(Bounds::default()))
        })
        .read(cx)
        .clone()
}

/// Returns the frame of a panel: a floating box at least as wide as the field, closed by a press
/// outside it and outside the field.
pub(crate) fn panel_box(anchorage: &Anchorage, layer: &Layer, cx: &App) -> Div {
    let field = anchorage.clone();
    let outside = layer.clone();
    let keys = layer.clone();

    floating(cx)
        .min_w(anchorage.get().size.width)
        .on_mouse_down_out(move |event, window, cx| {
            if !field.get().contains(&event.position) {
                outside.set(false, window, cx);
            }
        })
        .on_key_down(move |event, window, cx| {
            if keys.escape(&event.keystroke.key, None, window, cx) {
                cx.stop_propagation();
            }
        })
}

/// A box that shows a value and opens a layer under it: the shell of every picker.
pub(crate) struct Picker {
    pub anchorage: Anchorage,
    pub aria_label: SharedString,
    pub clear: Option<Handler>,
    pub face: Face,
    pub focus: FocusHandle,
    pub icon: IconName,
    pub id: ElementId,
    pub layer: Layer,
    pub open_keys: &'static [&'static str],
    pub options: Options,
    pub panel: Option<Panel>,
}

fn value_text(text: SharedString, color: Hsla) -> Div {
    div()
        .min_w_0()
        .overflow_hidden()
        .text_ellipsis()
        .whitespace_nowrap()
        .text_color(color)
        .child(text)
}

impl Picker {
    pub fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let Self {
            anchorage,
            aria_label,
            clear,
            face,
            focus,
            icon,
            id,
            layer,
            open_keys,
            options,
            panel,
        } = self;
        let metrics = Metrics::new(options.size, cx);
        let colors = cx.theme().colors.clone();
        let frozen = options.disabled || options.locked;
        let is_open = panel.is_some() && !frozen;
        let ink = if options.disabled {
            colors.ink_subtle
        } else {
            colors.ink
        };
        let face = match face {
            Face::Custom(element) => element,
            Face::MonoPlaceholder(text) => value_text(text, colors.ink_subtle)
                .font_family(tokens::FONT_MONO)
                .into_any_element(),
            Face::Placeholder(text) => value_text(text, colors.ink_subtle).into_any_element(),
            Face::Text(text) => value_text(text, ink).into_any_element(),
            Face::Tabular(text) => value_text(text, ink)
                .font_features(tabular())
                .into_any_element(),
            Face::Mono(text) => value_text(text, ink)
                .font_family(tokens::FONT_MONO)
                .into_any_element(),
        };
        let (press, keys, tab_focus) = (layer.clone(), layer.clone(), focus.clone());
        let clear_key = clear.clone();
        let trigger = div()
            .id((id.clone(), "trigger"))
            .role(Role::ComboBox)
            .aria_label(aria_label)
            .aria_expanded(is_open)
            .flex()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_2)
            .size_full()
            .min_w_0()
            .when(!options.disabled, |trigger| {
                trigger.track_focus(&tab_focus.tab_stop(true))
            })
            .when(!frozen, |trigger| {
                trigger
                    .cursor_pointer()
                    .on_click(move |_, window, cx| press.click_trigger(window, cx))
                    .on_key_down(move |event, window, cx| {
                        let key = event.keystroke.key.as_str();

                        if open_keys.contains(&key) && !keys.is_open(cx) {
                            keys.set(true, window, cx);
                            cx.stop_propagation();
                        } else if matches!(key, "delete" | "backspace")
                            && let Some(clear) = &clear_key
                        {
                            clear(window, cx);
                            cx.stop_propagation();
                        }
                    })
            })
            .child(face)
            .child(
                div()
                    .text_color(if options.disabled {
                        colors.ink_subtle
                    } else {
                        colors.ink_muted
                    })
                    .child(Icon::new(icon)),
            )
            .a11y_disabled(options.disabled);
        let mut leading = Vec::new();
        let mut trailing = Vec::new();

        if let Some(prefix) = options.prefix.clone() {
            leading.push(addon(prefix, false, metrics, &colors));
        }

        if let Some(suffix) = options.suffix.clone() {
            trailing.push(addon(suffix, true, metrics, &colors));
        }

        if let Some(clear) = clear.filter(|_| !frozen) {
            let button = AffixButton {
                focusable: true,
                icon: IconName::Close,
                id: (id.clone(), "clear").into(),
                label: cx.text(Text::InputPickerClear),
                on_click: Some(Box::new(move |window, cx| clear(window, cx))),
                on_press: None,
                on_release: None,
                pressed: None,
            };

            trailing.push(button.render(true, false, metrics, window, cx));
        }

        let content = panel.filter(|_| !frozen);

        if let Some(Panel {
            focus: Some(inside),
            start,
            ..
        }) = &content
        {
            layer.attach(&id, inside, start.as_ref(), window, cx);
        }

        let surround = {
            let (layer, id, anchorage) = (layer.clone(), id.clone(), anchorage.clone());

            move |row: AnyElement| {
                popup_under(
                    &id,
                    row,
                    &anchorage,
                    &layer,
                    content.map(|panel| panel.element),
                )
            }
        };

        Chrome {
            body: trigger.into_any_element(),
            error: options.error.clone(),
            focus,
            wraps: false,
            grows: false,
            height: None,
            mono: false,
            id,
            leading,
            metrics,
            options,
            overlay: None,
            surround: Some(Box::new(surround)),
            trailing,
        }
        .render(window, cx)
    }
}

/// Puts `content` in a layer under `row`, 4px below it, once the row has been drawn at least once.
pub(crate) fn popup_under(
    id: &ElementId,
    row: AnyElement,
    anchorage: &Anchorage,
    layer: &Layer,
    content: Option<AnyElement>,
) -> AnyElement {
    let (anchorage, note) = (anchorage.clone(), layer.clone());
    let measure = canvas(move |bounds, _, _| anchorage.set(bounds), |_, _, _, _| {})
        .absolute()
        .size_full();
    let popup = Popup::new(
        (id.clone(), "popup"),
        div().relative().child(row).child(measure),
    )
    .anchor(Anchor::TopLeft)
    .offset(px(4.0))
    .capture_any_mouse_down(move |_, _, cx| note.note_press(cx));

    match content {
        Some(content) => popup.content(content).into_any_element(),
        None => popup.into_any_element(),
    }
}

/// One row of a list.
pub(crate) struct ListItem {
    pub disabled: bool,
    pub label: SharedString,
    /// The part of the label to show bold, where a search matched.
    pub mark: Option<Range<usize>>,
    /// Bold, and told to screen readers.
    pub selected: bool,
    /// An icon at the end, such as the check of the chosen row.
    pub trailing: Option<IconName>,
}

/// The scroll position of a list and the row it last scrolled to, so that it follows the active
/// row only when that changes and not each time the list is drawn.
pub(crate) struct ListScroll {
    handle: UniformListScrollHandle,
    seen: Option<usize>,
}

impl ListScroll {
    /// `lead` is how many rows to show above the active one when the list first appears.
    pub(crate) fn follow(&mut self, active: Option<usize>, lead: usize) -> UniformListScrollHandle {
        if self.seen != active {
            let first = self.seen.is_none();

            self.seen = active;

            if let Some(active) = active {
                if first && lead > 0 {
                    self.handle
                        .scroll_to_item(active.saturating_sub(lead), ScrollStrategy::Top);
                } else {
                    self.handle.scroll_to_item(active, ScrollStrategy::Nearest);
                }
            }
        }

        self.handle.clone()
    }
}

pub(crate) fn list_scroll(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<ListScroll> {
    window.use_keyed_state((id.clone(), "scroll"), cx, |_, _| ListScroll {
        handle: UniformListScrollHandle::new(),
        seen: None,
    })
}

/// What a list needs to draw and to answer to the pointer.
pub(crate) struct ListView {
    pub active: Option<usize>,
    pub id: ElementId,
    pub items: Rc<Vec<ListItem>>,
    pub on_hover: PickHandler,
    pub on_pick: PickHandler,
    pub scroll: Entity<ListScroll>,
    /// Draws the ring around the active row, for a list that holds the focus.
    pub show_focus: bool,
}

/// Rows of one control height with a line between them, drawn only where they are visible.
pub(crate) fn list(view: ListView, cx: &mut App) -> AnyElement {
    let theme = cx.theme();
    let density = theme.density;
    let row_height = density.control_height();
    let count = view.items.len();
    let height = (row_height * count as f32).min(LIST_MAX_HEIGHT);
    let ListView {
        active,
        id,
        items,
        on_hover,
        on_pick,
        scroll,
        show_focus,
    } = view;

    let handle = scroll.update(cx, |scroll, _| scroll.follow(active, 0));
    let id_rows = id.clone();

    div()
        .id(id.clone())
        .role(Role::ListBox)
        .h(height)
        .w_full()
        .child(
            uniform_list(id_rows, count, move |range, _, cx| {
                let colors = cx.theme().colors.clone();
                let density = cx.theme().density;

                range
                    .map(|index| {
                        let item = &items[index];
                        let is_active = active == Some(index);
                        let (before, marked, after) = split(&item.label, item.mark.clone());
                        let pick = on_pick.clone();
                        let hover = on_hover.clone();

                        div()
                            .id((id.clone(), format!("option-{index}")))
                            .role(Role::ListBoxOption)
                            .aria_label(item.label.clone())
                            .aria_selected(item.selected)
                            .relative()
                            .flex()
                            .items_center()
                            .justify_between()
                            .gap(tokens::SPACE_2)
                            .w_full()
                            .h(row_height)
                            .px(density.control_padding())
                            .when(index + 1 < count, |row| row.border_b_1())
                            .border_color(colors.line)
                            .bg(if is_active && !item.disabled {
                                colors.surface_hover
                            } else {
                                colors.bg
                            })
                            .text_color(if item.disabled {
                                colors.ink_subtle
                            } else {
                                colors.ink
                            })
                            .text_size(density.text_size())
                            .line_height(density.text_size())
                            .whitespace_nowrap()
                            .when(item.selected, |row| row.font_weight(FontWeight::MEDIUM))
                            .when(item.disabled, |row| {
                                row.cursor(gpui::CursorStyle::OperationNotAllowed)
                            })
                            .when(!item.disabled, |row| {
                                row.cursor_pointer()
                                    .on_hover({
                                        let hover = hover.clone();

                                        move |hovered, window, cx| {
                                            if *hovered {
                                                hover(index, window, cx);
                                            }
                                        }
                                    })
                                    .on_click(move |_, window, cx| pick(index, window, cx))
                            })
                            .child(
                                div()
                                    .flex()
                                    .items_center()
                                    .min_w_0()
                                    .overflow_hidden()
                                    .child(before)
                                    .when_some(marked, |label, marked| {
                                        label.child(
                                            div().font_weight(FontWeight::SEMIBOLD).child(marked),
                                        )
                                    })
                                    .child(after),
                            )
                            .children(item.trailing.map(Icon::new))
                            .when(is_active && show_focus && !item.disabled, |row| {
                                row.child(
                                    div()
                                        .absolute()
                                        .inset_0()
                                        .border_2()
                                        .border_color(colors.focus),
                                )
                            })
                            .a11y_disabled(item.disabled)
                    })
                    .collect::<Vec<_>>()
            })
            .track_scroll(&handle)
            .size_full(),
        )
        .into_any_element()
}

fn split(
    label: &SharedString,
    mark: Option<Range<usize>>,
) -> (SharedString, Option<SharedString>, SharedString) {
    match mark {
        Some(range) => (
            label[..range.start].to_string().into(),
            Some(label[range.clone()].to_string().into()),
            label[range.end..].to_string().into(),
        ),
        None => (label.clone(), None, SharedString::default()),
    }
}

/// The row of a list that has nothing to show.
pub(crate) fn empty_row(text: SharedString, cx: &App) -> AnyElement {
    let theme = cx.theme();

    div()
        .flex()
        .items_center()
        .h(theme.density.control_height())
        .px(theme.density.control_padding())
        .text_size(theme.density.text_size())
        .text_color(theme.colors.ink_muted)
        .child(text)
        .into_any_element()
}
