use super::pad::Pad;
use crate::roving::{Arrows, Roving};
use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, Pixels, RenderOnce, Role, SharedString,
    Window, canvas, div, prelude::*, px,
};

/// How a [`Group`] places its children.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum GroupLayout {
    /// Controls side by side.
    #[default]
    Horizontal,
    /// Controls stacked, all as wide as the widest.
    Vertical,
    /// Cells in equal columns, as many as fit at `min_width`, and fewer when there are fewer
    /// cells.
    Grid,
}

enum Item {
    Element(AnyElement),
    Pad(Pad),
}

/// Neighbours with one line between them instead of two: each one overlaps the previous by 1px.
/// Use a row or a column for buttons and inputs, and a grid for cards, metrics and pads.
///
/// In a row or a column, the item that is hovered or has focus inside shows its whole border: the one after
/// it loses the pixel that covers it.
#[derive(IntoElement)]
pub struct Group {
    id: ElementId,
    items: Vec<Item>,
    label: Option<SharedString>,
    layout: GroupLayout,
    min_width: Pixels,
}

impl Group {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            layout: GroupLayout::default(),
            min_width: px(200.0),
        }
    }

    /// Sets what screen readers announce for the group, such as "View".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn layout(mut self, layout: GroupLayout) -> Self {
        self.layout = layout;
        self
    }

    /// The narrowest a column of a grid gets. Default 200px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }

    /// Adds pads that are one tab stop together. The arrow keys move focus: Left and Right wrap,
    /// Up and Down move by row, and Home and End go to the ends.
    pub fn pads(mut self, pads: impl IntoIterator<Item = Pad>) -> Self {
        self.items.extend(pads.into_iter().map(Item::Pad));
        self
    }
}

impl ParentElement for Group {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.items.extend(elements.into_iter().map(Item::Element));
    }
}

/// Each child overlaps the one before it, and loses that pixel while the one before is active.
fn line_cells(
    id: &ElementId,
    children: Vec<AnyElement>,
    vertical: bool,
    window: &mut Window,
    cx: &mut App,
) -> Vec<AnyElement> {
    let mut covered = false;
    let mut cells = Vec::new();

    for (index, child) in children.into_iter().enumerate() {
        let hovered =
            window.use_keyed_state((id.clone(), format!("hover-{index}")), cx, |_, _| false);
        let focus = window
            .use_keyed_state((id.clone(), format!("focus-{index}")), cx, |_, cx| {
                cx.focus_handle()
            })
            .read(cx)
            .clone();
        let active = *hovered.read(cx) || focus.contains_focused(window, cx);
        let cell = div()
            .id((id.clone(), format!("cell-{index}")))
            .track_focus(&focus)
            .on_hover(move |&is_hovered, _, cx| {
                hovered.update(cx, |hovered, cx| {
                    if *hovered != is_hovered {
                        *hovered = is_hovered;
                        cx.notify();
                    }
                });
            })
            .flex()
            .when(vertical, |cell| cell.flex_col())
            .when(index > 0 && vertical, |cell| cell.mt(px(-1.0)))
            .when(index > 0 && !vertical, |cell| cell.ml(px(-1.0)))
            .child(child);

        cells.push(
            div()
                .flex()
                .when(vertical, |trim| trim.flex_col())
                .when(covered && !active, |trim| trim.overflow_hidden())
                .child(cell)
                .into_any_element(),
        );
        covered = active;
    }

    cells
}

fn grid_rows(children: Vec<AnyElement>, columns: usize) -> Vec<AnyElement> {
    let cell = |column: usize| {
        div()
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .when(column > 0, |cell| cell.ml(px(-1.0)))
    };
    let mut cells = children.into_iter();
    let mut rows = Vec::new();

    while cells.len() > 0 {
        let row = (0..columns).map(|column| match cells.next() {
            Some(child) => cell(column).child(child),
            None => cell(column),
        });

        rows.push(
            div()
                .flex()
                .when(!rows.is_empty(), |row| row.mt(px(-1.0)))
                .children(row)
                .into_any_element(),
        );
    }

    rows
}

impl RenderOnce for Group {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let grid = self.layout == GroupLayout::Grid;
        let vertical = self.layout == GroupLayout::Vertical;
        let count = self.items.len().max(1);
        let measured =
            window.use_keyed_state((self.id.clone(), "width"), cx, |_, _| None::<Pixels>);
        let columns = match *measured.read(cx) {
            Some(width) if grid => ((width / self.min_width).floor() as usize).clamp(1, count),
            _ if vertical => 1,
            _ => count,
        };

        let has_pads = self.items.iter().any(|item| matches!(item, Item::Pad(_)));
        let enabled = self
            .items
            .iter()
            .map(|item| matches!(item, Item::Pad(pad) if pad.is_enabled()))
            .collect();
        let stop = window.use_keyed_state((self.id.clone(), "stop"), cx, |_, _| None::<usize>);
        let held = *stop.read(cx);
        let current = held.or_else(|| {
            self.items
                .iter()
                .position(|item| matches!(item, Item::Pad(pad) if pad.is_selected()))
        });
        let roving = Roving::new((self.id.clone(), "pads"), enabled, current, window, cx);
        let on_key = roving.on_key_down(Arrows::Grid { columns }, move |index, _, cx| {
            stop.update(cx, |stop, _| *stop = Some(index));
        });
        let children: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| match item {
                Item::Element(element) => element,
                Item::Pad(pad) => pad.in_group(roving.handle(index)).into_any_element(),
            })
            .collect();
        let cells = if grid {
            grid_rows(children, columns)
        } else {
            line_cells(&self.id, children, vertical, window, cx)
        };

        div()
            .id(self.id)
            .role(Role::Group)
            .flex()
            .when(grid, |group| {
                group.relative().flex_col().w_full().child(
                    canvas(
                        move |bounds, _, cx| {
                            measured.update(cx, |width, cx| {
                                if *width != Some(bounds.size.width) {
                                    *width = Some(bounds.size.width);
                                    cx.notify();
                                }
                            });
                        },
                        |_, _, _, _| {},
                    )
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full(),
                )
            })
            .when(vertical, |group| group.flex_col().items_stretch())
            .when(!grid && !vertical, |group| group.items_end())
            .when(has_pads, |group| group.on_key_down(on_key))
            .when_some(self.label, |group, label| group.aria_label(label))
            .children(cells)
    }
}
