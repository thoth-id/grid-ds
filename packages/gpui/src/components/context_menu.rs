use super::menu::{MenuItem, MenuPanel, Start};
use super::motion::{Enter, animate_child};
use super::open::OpenProps;
use gpui::{
    AnchoredPositionMode, AnyElement, App, ElementId, IntoElement, MouseButton, ParentElement,
    Pixels, Point, RenderOnce, SharedString, Window, anchored, deferred, div, prelude::*,
};
use gpui_base::POPUP_PRIORITY;
use std::cell::Cell;
use std::rc::Rc;

#[derive(Clone, Copy)]
enum Place {
    /// Relative to the top left corner of the area.
    Area(Point<Pixels>),
    Window(Point<Pixels>),
}

/// A menu that a right click opens over an area, with the same items as `DropdownMenu`.
/// Offer the same actions somewhere visible too: a right click is hidden on touch.
#[derive(IntoElement)]
pub struct ContextMenu {
    id: ElementId,
    children: Vec<AnyElement>,
    default_position: Option<Point<Pixels>>,
    items: Vec<MenuItem>,
    label: Option<SharedString>,
}

impl ContextMenu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            children: Vec::new(),
            default_position: None,
            items: Vec::new(),
            label: None,
        }
    }

    /// Opens it at this point, from the top left corner of the area, on the first frame.
    /// For previews.
    pub fn default_position(mut self, position: Point<Pixels>) -> Self {
        self.default_position = Some(position);
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = MenuItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the menu for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl ParentElement for ContextMenu {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ContextMenu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let default_position = self.default_position;
        let layer = OpenProps {
            default_open: default_position.is_some(),
            ..OpenProps::default()
        }
        .bind(&self.id, window, cx);
        let place = window.use_keyed_state((self.id.clone(), "place"), cx, |_, _| {
            Place::Area(default_position.unwrap_or_default())
        });
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();

        // A right-click while it is open moves it. The open panel also sees that press as outside
        // and would close it after this handler, so it skips that one close.
        let moved = window
            .use_keyed_state((self.id.clone(), "moved"), cx, |_, _| {
                Rc::new(Cell::new(false))
            })
            .read(cx)
            .clone();
        let open = layer.clone();
        let at = place.clone();
        let reopened = moved.clone();
        let area = div()
            .id(self.id.clone())
            .relative()
            .on_mouse_down(MouseButton::Right, move |event, window, cx| {
                reopened.set(open.is_open(cx));
                open.set(false, window, cx);
                at.update(cx, |place, _| *place = Place::Window(event.position));
                open.set(true, window, cx);
                cx.stop_propagation();
            })
            .children(self.children);

        if !layer.is_open(cx) {
            return area;
        }

        let (mode, position) = match *place.read(cx) {
            Place::Area(position) => (AnchoredPositionMode::Local, position),
            Place::Window(position) => (AnchoredPositionMode::Window, position),
        };
        let start = if !layer.opened_by_user(cx) {
            layer.take_focus(cx);

            Start::None
        } else if window.last_input_was_keyboard() {
            Start::First
        } else {
            // Like native menus, a menu opened with the mouse marks no item until an arrow key.
            Start::None
        };

        layer.attach(&self.id, &focus, None, window, cx);

        let close = layer.clone();
        let outside = layer.clone();

        // The anchored layer sits where its parent starts, so a corner pins it to the area.
        area.child(
            div().absolute().top_0().left_0().child(
                deferred(
                    anchored()
                        .position_mode(mode)
                        .position(position)
                        .snap_to_window_with_margin(gpui::px(8.0))
                        .child(animate_child(
                            MenuPanel::new(
                                (self.id.clone(), "menu"),
                                &focus,
                                Rc::new(self.items),
                                move |window, cx| close.set(false, window, cx),
                            )
                            .label(self.label)
                            .start(start)
                            .on_outside(move |window, cx| {
                                if !moved.replace(false) {
                                    outside.set(false, window, cx);
                                }
                            }),
                            (self.id, "enter"),
                            Enter::POP,
                            cx,
                        )),
                )
                .with_priority(POPUP_PRIORITY),
            ),
        )
    }
}
