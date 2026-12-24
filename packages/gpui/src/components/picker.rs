//! The box and floating panel shared by the select, date, time, colour and combobox inputs.

use super::icon::{Icon, IconSource};
use super::input::{AffixButton, Chrome, Metrics, Options, addon};
use super::input_select::{InputOption, OptionRender};
use super::open::Layer;
use super::popup::Popup;
use crate::icon_name::IconName;
use crate::shared::{floating, focus_ring, tabular};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    Anchor, AnyElement, App, Bounds, Div, ElementId, Entity, FocusHandle, FontWeight, Hsla,
    InteractiveElement, IntoElement, ParentElement, Pixels, Role, ScrollHandle, ScrollStrategy,
    SharedString,
    StatefulInteractiveElement, Styled, UniformListScrollHandle, Window, canvas, div, prelude::*,
    point, px, uniform_list,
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
    /// An element drawn in place of a value, and the value screen readers get.
    Rich(AnyElement, SharedString),
    Mono(SharedString),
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
        let spoken = match &face {
            Face::Rich(_, value) => Some(value.clone()),
            _ => None,
        };
        let face = match face {
            Face::Custom(element) | Face::Rich(element, _) => element,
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
            .when_some(spoken, |trigger, value| trigger.aria_value(value))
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
            // Like React, a picker that starts open leaves focus where it is.
            if !layer.opened_by_user(cx) {
                layer.take_focus(cx);
            }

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
#[derive(Default)]
pub(crate) struct ListItem {
    /// Drawn instead of the label, with the option it belongs to.
    pub custom: Option<(OptionRender, InputOption)>,
    pub description: Option<SharedString>,
    pub disabled: bool,
    pub group: Option<SharedString>,
    pub icon: Option<IconSource>,
    pub label: SharedString,
    /// The part of the label to show bold, where a search matched.
    pub mark: Option<Range<usize>>,
    /// Bold, and told to screen readers.
    pub selected: bool,
    /// An icon at the end, such as the check of the chosen row.
    pub trailing: Option<IconName>,
}

impl ListItem {
    pub(crate) fn option(item: &InputOption, render: Option<OptionRender>) -> Self {
        Self {
            custom: render.map(|render| (render, item.clone())),
            description: item.description.clone(),
            disabled: item.disabled,
            group: item.group.clone(),
            icon: item.icon.clone(),
            label: item.label.clone(),
            ..Self::default()
        }
    }
}

/// The scroll position of a list and the row it last scrolled to, so that it follows the active
/// row only when that changes and not each time the list is drawn.
pub(crate) struct ListScroll {
    handle: UniformListScrollHandle,
    /// For a list with sections or descriptions, whose rows differ in height.
    rows: ScrollHandle,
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

    /// Like `follow` for rows of known heights: `spans` holds where each option starts and ends.
    fn follow_spans(
        &mut self,
        active: Option<usize>,
        spans: &[(Pixels, Pixels)],
        viewport: Pixels,
    ) -> ScrollHandle {
        if self.seen != active {
            self.seen = active;

            if let Some(&(top, bottom)) = active.and_then(|active| spans.get(active)) {
                let offset = self.rows.offset();
                let current = -offset.y;

                if top < current {
                    self.rows.set_offset(point(offset.x, -top));
                } else if bottom > current + viewport {
                    self.rows.set_offset(point(offset.x, viewport - bottom));
                }
            }
        }

        self.rows.clone()
    }
}

pub(crate) fn list_scroll(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<ListScroll> {
    window.use_keyed_state((id.clone(), "scroll"), cx, |_, _| ListScroll {
        handle: UniformListScrollHandle::new(),
        rows: ScrollHandle::new(),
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

/// What the rows of a list share.
struct Rows {
    active: Option<usize>,
    id: ElementId,
    on_hover: PickHandler,
    on_pick: PickHandler,
    show_focus: bool,
}

impl Rows {
    fn row(&self, index: usize, item: &ListItem, height: Pixels, last: bool, cx: &mut App) -> AnyElement {
        let colors = cx.theme().colors.clone();
        let density = cx.theme().density;
        let is_active = self.active == Some(index);
        let (before, marked, after) = split(&item.label, item.mark.clone());
        let pick = self.on_pick.clone();
        let hover = self.on_hover.clone();
        let icon = item
            .icon
            .as_ref()
            .filter(|_| item.custom.is_none())
            .map(|icon| icon.render(px(16.0), cx));
        let custom = item
            .custom
            .as_ref()
            .map(|(render, option)| render(option, cx));
        let text = custom.unwrap_or_else(|| {
            div()
                .flex()
                .flex_col()
                .min_w_0()
                .overflow_hidden()
                .child(
                    div()
                        .flex()
                        .child(before)
                        .when_some(marked, |label, marked| {
                            label.child(div().font_weight(FontWeight::SEMIBOLD).child(marked))
                        })
                        .child(after),
                )
                .children(item.description.clone().map(|description| {
                    div()
                        .text_color(colors.ink_muted)
                        .font_weight(FontWeight::NORMAL)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .child(description)
                }))
                .into_any_element()
        });

        div()
            .id((self.id.clone(), format!("option-{index}")))
            .role(Role::ListBoxOption)
            .aria_label(item.label.clone())
            .when_some(item.description.clone(), |row, description| {
                row.aria_description(description)
            })
            .aria_selected(item.selected)
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_2)
            .w_full()
            .h(height)
            .px(density.control_padding())
            .when(!last, |row| row.border_b_1())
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
            .line_height(density.line_height())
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
                    .flex_1()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .min_w_0()
                    .overflow_hidden()
                    .children(icon)
                    .child(text),
            )
            .children(item.trailing.map(Icon::new))
            .when(is_active && self.show_focus && !item.disabled, |row| {
                row.child(focus_ring(px(0.0), cx))
            })
            .a11y_disabled(item.disabled)
            .into_any_element()
    }
}

/// Rows of one control height with a line between them, drawn only where they are visible. A list
/// with sections or descriptions draws every row instead, since their heights differ.
pub(crate) fn list(view: ListView, cx: &mut App) -> AnyElement {
    let theme = cx.theme();
    let row_height = theme.density.control_height();
    let count = view.items.len();
    let ListView {
        active,
        id,
        items,
        on_hover,
        on_pick,
        scroll,
        show_focus,
    } = view;
    let rows = Rows {
        active,
        id: id.clone(),
        on_hover,
        on_pick,
        show_focus,
    };

    if items
        .iter()
        .any(|item| item.group.is_some() || item.description.is_some())
    {
        return sectioned(rows, &items, scroll, cx);
    }

    let height = (row_height * count as f32).min(LIST_MAX_HEIGHT);
    let handle = scroll.update(cx, |scroll, _| scroll.follow(active, 0));

    div()
        .id(id.clone())
        .role(Role::ListBox)
        .h(height)
        .w_full()
        .child(
            uniform_list(id, count, move |range, _, cx| {
                range
                    .map(|index| {
                        rows.row(index, &items[index], row_height, index + 1 == count, cx)
                    })
                    .collect::<Vec<_>>()
            })
            .track_scroll(&handle)
            .size_full(),
        )
        .into_any_element()
}

/// The height of the name of a section.
const HEADING_HEIGHT: Pixels = px(28.0);

fn sectioned(
    rows: Rows,
    items: &[ListItem],
    scroll: Entity<ListScroll>,
    cx: &mut App,
) -> AnyElement {
    let colors = cx.theme().colors.clone();
    let density = cx.theme().density;
    let count = items.len();
    let mut sections: Vec<AnyElement> = Vec::new();
    let mut spans = Vec::with_capacity(count);
    let mut top = px(0.0);
    let mut start = 0;

    while start < count {
        let group = items[start].group.clone();
        let end = items[start..]
            .iter()
            .position(|item| item.group != group)
            .map_or(count, |length| start + length);
        let mut section_top = group.is_some().then_some(top);
        let mut children = Vec::new();

        if group.is_some() {
            top += HEADING_HEIGHT;
        }

        for (index, item) in items.iter().enumerate().take(end).skip(start) {
            let height = if item.description.is_some() {
                density.control_height() + px(16.0)
            } else {
                density.control_height()
            };

            // The first option of a section brings the name of the section into view with it.
            spans.push((section_top.take().unwrap_or(top), top + height));
            top += height;
            children.push(rows.row(index, item, height, index + 1 == count, cx));
        }

        match group {
            Some(group) => sections.push(
                div()
                    .id((rows.id.clone(), format!("group-{start}")))
                    .role(Role::Group)
                    .aria_label(group.clone())
                    .flex()
                    .flex_col()
                    .flex_none()
                    .child(
                        div()
                            .flex()
                            .flex_none()
                            .items_center()
                            .h(HEADING_HEIGHT)
                            .px(density.control_padding())
                            .border_b_1()
                            .border_color(colors.line)
                            .text_color(colors.ink_muted)
                            .text_size(px(12.0))
                            .child(group),
                    )
                    .children(children)
                    .into_any_element(),
            ),
            None => sections.extend(children),
        }

        start = end;
    }

    let viewport = top.min(LIST_MAX_HEIGHT);
    let handle = scroll.update(cx, |scroll, _| {
        scroll.follow_spans(rows.active, &spans, viewport)
    });

    div()
        .id(rows.id.clone())
        .role(Role::ListBox)
        .flex()
        .flex_col()
        .w_full()
        .h(viewport)
        .overflow_y_scroll()
        .track_scroll(&handle)
        .children(sections)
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
