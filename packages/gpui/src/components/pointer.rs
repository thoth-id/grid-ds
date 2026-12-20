//! Pointer helpers for controls that follow a drag, such as `Fader`, `Knob` and `XyPad`.

use gpui::{
    App, AppContext, Bounds, Context, DragMoveEvent, ElementId, Empty, InteractiveElement,
    IntoElement, Modifiers, MouseButton, MouseDownEvent, MouseMoveEvent, MouseUpEvent, Pixels,
    Point, Render, StatefulInteractiveElement, Window,
};
use std::cell::{Cell, RefCell};
use std::rc::Rc;

/// What happened to the pointer over a control that follows it.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(super) enum Gesture {
    Down,
    /// The pointer moved with the button held, anywhere in the window.
    Move,
    Up,
}

#[derive(Clone, Copy, Debug)]
pub(super) struct Touch {
    pub(super) position: Point<Pixels>,
    pub(super) modifiers: Modifiers,
    /// 2 on the second press of a double click.
    pub(super) clicks: usize,
}

pub(super) type PointerHandler = Rc<dyn Fn(Gesture, Touch, &mut Window, &mut App)>;

#[derive(Clone)]
struct Dragging(ElementId);

impl Render for Dragging {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        Empty
    }
}

/// Reports the left button going down on the element, every move after that until it goes
/// up, even outside the element, and the release.
pub(super) fn follow<E>(element: E, id: ElementId, handler: PointerHandler) -> E
where
    E: InteractiveElement + StatefulInteractiveElement,
{
    let (on_down, on_move, on_up, on_up_out) =
        (handler.clone(), handler.clone(), handler.clone(), handler);
    let owner = id.clone();
    let touch = |position, modifiers, clicks| Touch {
        position,
        modifiers,
        clicks,
    };

    element
        .on_mouse_down(
            MouseButton::Left,
            move |event: &MouseDownEvent, window, cx| {
                let touch = touch(event.position, event.modifiers, event.click_count);

                on_down(Gesture::Down, touch, window, cx);
            },
        )
        .on_drag(Dragging(id), |dragging, _, _, cx| {
            cx.stop_propagation();
            cx.new(|_| dragging.clone())
        })
        .on_drag_move(move |event: &DragMoveEvent<Dragging>, window, cx| {
            if event.drag(cx).0 == owner {
                let MouseMoveEvent {
                    position,
                    modifiers,
                    ..
                } = event.event;

                on_move(Gesture::Move, touch(position, modifiers, 1), window, cx);
            }
        })
        .on_mouse_up(
            MouseButton::Left,
            move |event: &MouseUpEvent, window, cx| {
                on_up(
                    Gesture::Up,
                    touch(event.position, event.modifiers, event.click_count),
                    window,
                    cx,
                );
            },
        )
        .on_mouse_up_out(
            MouseButton::Left,
            move |event: &MouseUpEvent, window, cx| {
                on_up_out(
                    Gesture::Up,
                    touch(event.position, event.modifiers, event.click_count),
                    window,
                    cx,
                );
            },
        )
}

/// A value that lives as long as the element at `id` is drawn, shared without an entity, for
/// state that the handlers of an element read and write but that never needs a redraw by itself.
pub(super) fn memo<T: Default + 'static>(
    id: impl Into<ElementId>,
    window: &mut Window,
    cx: &mut App,
) -> Rc<RefCell<T>> {
    window
        .use_keyed_state(id, cx, |_, _| Rc::new(RefCell::new(T::default())))
        .read(cx)
        .clone()
}

/// Returns the bounds of an element at the last frame, written by a canvas in the element.
pub(super) fn bounds_slot(
    id: impl Into<ElementId>,
    window: &mut Window,
    cx: &mut App,
) -> Rc<Cell<Bounds<Pixels>>> {
    window
        .use_keyed_state(id, cx, |_, _| Rc::new(Cell::new(Bounds::default())))
        .read(cx)
        .clone()
}

/// Whether the focus ring shows: the control has focus because of the keyboard.
pub(super) fn shows_focus(
    focus: &gpui::FocusHandle,
    is_enabled: bool,
    window: &Window,
    cx: &App,
) -> bool {
    is_enabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx)
}
