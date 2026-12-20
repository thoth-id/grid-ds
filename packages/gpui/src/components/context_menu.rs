use super::menu::{MenuItem, MenuPanel, Start};
use gpui::{
    AnyElement, AnchoredPositionMode, App, ElementId, FocusHandle, IntoElement, MouseButton,
    ParentElement, Pixels, Point, RenderOnce, SharedString, Window, anchored, deferred, div,
    prelude::*,
};
use gpui_base::POPUP_PRIORITY;
use std::rc::Rc;

enum Place {
    /// Relative to the top left corner of the area.
    Area(Point<Pixels>),
    Window(Point<Pixels>),
}

struct Opened {
    place: Place,
    by_user: bool,
    focus_pending: bool,
    restore: Option<FocusHandle>,
}

#[derive(Default)]
struct State {
    opened: Option<Opened>,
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
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State {
            opened: default_position.map(|position| Opened {
                place: Place::Area(position),
                by_user: false,
                focus_pending: false,
                restore: None,
            }),
        });
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();

        let open = state.clone();
        let area = div()
            .id(self.id.clone())
            .relative()
            .on_mouse_down(MouseButton::Right, move |event, window, cx| {
                let restore = window.focused(cx);

                open.update(cx, |state, cx| {
                    state.opened = Some(Opened {
                        place: Place::Window(event.position),
                        by_user: true,
                        focus_pending: true,
                        restore,
                    });
                    cx.notify();
                });
                cx.stop_propagation();
            })
            .children(self.children);

        let Some(opened) = &state.read(cx).opened else {
            return area;
        };

        let (place, position) = match opened.place {
            Place::Area(position) => (AnchoredPositionMode::Local, position),
            Place::Window(position) => (AnchoredPositionMode::Window, position),
        };
        let start = if opened.by_user {
            Start::First
        } else {
            Start::None
        };

        if opened.focus_pending {
            let focus = focus.clone();

            window.defer(cx, move |window, cx| focus.focus(window, cx));
            state.update(cx, |state, _| {
                if let Some(opened) = &mut state.opened {
                    opened.focus_pending = false;
                }
            });
        }

        let close = {
            let focus = focus.clone();

            Rc::new(move |window: &mut Window, cx: &mut App| {
                let restore = state.update(cx, |state, cx| {
                    cx.notify();
                    state.opened.take().and_then(|opened| opened.restore)
                });

                if focus.contains_focused(window, cx) {
                    match restore {
                        Some(restore) => restore.focus(window, cx),
                        None => window.blur(cx),
                    }
                }
            })
        };
        let dismiss = close.clone();
        let outside = close;

        // The anchored layer sits where its parent starts, so a corner pins it to the area.
        area.child(div().absolute().top_0().left_0().child(
            deferred(
                anchored()
                    .position_mode(place)
                    .position(position)
                    .snap_to_window_with_margin(gpui::px(8.0))
                    .child(
                        MenuPanel::new(
                            (self.id, "menu"),
                            &focus,
                            Rc::new(self.items),
                            move |window, cx| dismiss(window, cx),
                        )
                        .label(self.label)
                        .start(start)
                        .close_on_blur()
                        .on_outside(move |window, cx| outside(window, cx)),
                    ),
            )
            .with_priority(POPUP_PRIORITY),
        ))
    }
}
