use super::orientation::Orientation;
use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};

/// Buttons or inputs side by side with one line between them instead of two:
/// each neighbour overlaps the previous one by 1px. The item that is hovered or has focus inside
/// shows its whole border: the one after it loses the pixel that covers it.
#[derive(IntoElement)]
pub struct Group {
    id: ElementId,
    children: Vec<AnyElement>,
    label: Option<SharedString>,
    orientation: Orientation,
}

impl Group {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            children: Vec::new(),
            label: None,
            orientation: Orientation::default(),
        }
    }

    /// Sets what screen readers announce for the group, such as "View".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }
}

impl ParentElement for Group {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Group {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let vertical = self.orientation == Orientation::Vertical;
        let mut covered = false;
        let mut cells = Vec::new();

        for (index, child) in self.children.into_iter().enumerate() {
            let hovered =
                window.use_keyed_state((self.id.clone(), format!("hover-{index}")), cx, |_, _| {
                    false
                });
            let focus = window
                .use_keyed_state((self.id.clone(), format!("focus-{index}")), cx, |_, cx| {
                    cx.focus_handle()
                })
                .read(cx)
                .clone();
            let active = *hovered.read(cx) || focus.contains_focused(window, cx);
            let cell = div()
                .id((self.id.clone(), format!("cell-{index}")))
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
                    .child(cell),
            );
            covered = active;
        }

        div()
            .id(self.id)
            .role(Role::Group)
            .flex()
            .when(vertical, |group| group.flex_col().items_stretch())
            .when(!vertical, |group| group.items_end())
            .when_some(self.label, |group, label| group.aria_label(label))
            .children(cells)
    }
}
