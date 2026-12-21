use super::icon::Icon;
use crate::core::lists::move_item;
use crate::icon_name::IconName;
use crate::shared::{Fade, cell_ring, floating};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Bounds, CursorStyle, DispatchPhase, Edges, ElementId, IntoElement,
    KeyDownEvent, MouseButton, MouseMoveEvent, MouseUpEvent, Pixels, Point, RenderOnce, Role,
    ScrollHandle, SharedString, Size, Window, anchored, canvas, deferred, div, point, prelude::*,
    px,
};
use gpui_base::POPUP_PRIORITY;
use std::cell::RefCell;
use std::rc::Rc;

type ItemsHandler<T> = Rc<dyn Fn(Vec<T>, &mut Window, &mut App)>;
type Slots = Rc<RefCell<Vec<Bounds<Pixels>>>>;

/// How far the pointer moves before a press becomes a drag.
const DRAG_START: Pixels = px(5.0);

/// How the items are laid out, which sets the arrow keys that move a picked-up item.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum SortableLayout {
    #[default]
    Vertical,
    Horizontal,
    /// Wraps to the width, with cells of at least `min_width`.
    Grid,
}

/// A press that may turn into a pointer drag.
#[derive(Clone, Copy)]
pub(crate) struct Grab {
    /// Where the pointer is.
    pub at: Point<Pixels>,
    /// Where it was when pressed, to tell a click from a drag.
    pub start: Point<Pixels>,
    /// Where the pointer is inside the item, so the ghost keeps its place under it.
    pub offset: Point<Pixels>,
    pub size: Size<Pixels>,
    pub moved: bool,
}

impl Grab {
    pub fn new(at: Point<Pixels>, item: Bounds<Pixels>) -> Self {
        Self {
            at,
            start: at,
            offset: at - item.origin,
            size: item.size,
            moved: false,
        }
    }

    /// Follows the pointer. Returns whether the press is a drag by now.
    pub fn to(&mut self, at: Point<Pixels>) -> bool {
        self.at = at;
        self.moved =
            self.moved || (at.x - self.start.x).abs() + (at.y - self.start.y).abs() >= DRAG_START;

        self.moved
    }

    /// Returns the top left of the ghost, in the window.
    pub fn ghost_origin(&self) -> Point<Pixels> {
        self.at - self.offset
    }
}

/// Returns the index of the slot nearest to `at`: by height in a column, by width in a row, by
/// distance in a grid.
pub(crate) fn nearest(
    layout: SortableLayout,
    slots: &[Bounds<Pixels>],
    at: Point<Pixels>,
) -> usize {
    let distance = |slot: &Bounds<Pixels>| {
        let center = slot.center();
        let (dx, dy) = (f32::from(center.x - at.x), f32::from(center.y - at.y));

        match layout {
            SortableLayout::Vertical => dy.abs(),
            SortableLayout::Horizontal => dx.abs(),
            SortableLayout::Grid => dx * dx + dy * dy,
        }
    };

    slots
        .iter()
        .enumerate()
        .min_by(|(_, a), (_, b)| distance(a).total_cmp(&distance(b)))
        .map_or(0, |(index, _)| index)
}

/// How many slots a picked-up item moves for an arrow key, or `None` for other keys.
pub(crate) fn arrow_step(key: &str, layout: SortableLayout, columns: usize) -> Option<isize> {
    let columns = columns as isize;

    match key {
        "up" if layout != SortableLayout::Horizontal => Some(-columns),
        "down" if layout != SortableLayout::Horizontal => Some(columns),
        "left" if layout != SortableLayout::Vertical => Some(-1),
        "right" if layout != SortableLayout::Vertical => Some(1),
        _ => None,
    }
}

/// How many slots share the first row of a grid.
pub(crate) fn grid_columns(slots: &[Bounds<Pixels>]) -> usize {
    let Some(first) = slots.first() else {
        return 1;
    };

    slots
        .iter()
        .filter(|slot| (slot.origin.y - first.origin.y).abs() < px(1.0))
        .count()
        .max(1)
}

fn grip_frame(icon: IconName) -> gpui::Div {
    div()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .w(px(36.0))
        .child(Icon::new(icon))
}

/// Returns the grip of the left column of an item.
pub(crate) fn grip(icon: IconName, cx: &App) -> gpui::Div {
    let colors = &cx.theme().colors;
    let ink = colors.ink;

    grip_frame(icon)
        .text_color(colors.ink_subtle)
        .hover(move |style| style.text_color(ink))
}

/// Returns a grip that takes the pointer, with the id `id`. Its colour fades on hover, like
/// the handle of the React item.
pub(crate) fn grip_handle(
    icon: IconName,
    id: impl Into<ElementId>,
    window: &mut Window,
    cx: &mut App,
) -> gpui::Stateful<gpui::Div> {
    let id: ElementId = id.into();
    let fade = Fade::new((id.clone(), "fade"), window, cx);
    let colors = &cx.theme().colors;

    fade.track(grip_frame(icon).id(id)).text_color(fade.color([
        colors.ink_subtle,
        colors.ink,
        colors.ink,
    ]))
}

/// How far from the edge of a scrollable area a drag starts to scroll it.
const EDGE_ZONE: Pixels = px(48.0);

/// How many pixels to scroll per frame for a pointer at `at` in an area from `start` to `end`:
/// negative toward the start, faster the closer to the edge, `None` in the middle.
pub(crate) fn edge_step(at: Pixels, start: Pixels, end: Pixels) -> Option<Pixels> {
    let speed = |depth: Pixels| px((2.0 + 8.0 * (depth / EDGE_ZONE).clamp(0.0, 1.0)).round());

    if at < start + EDGE_ZONE {
        Some(-speed(start + EDGE_ZONE - at))
    } else if at > end - EDGE_ZONE {
        Some(speed(at - (end - EDGE_ZONE)))
    } else {
        None
    }
}

/// Scrolls `handle` by `delta` pixels, kept inside the content.
pub(crate) fn scroll_by(handle: &ScrollHandle, delta: Point<Pixels>) {
    let (offset, max) = (handle.offset(), handle.max_offset());

    handle.set_offset(point(
        (offset.x - delta.x).clamp(-max.x, px(0.0)),
        (offset.y - delta.y).clamp(-max.y, px(0.0)),
    ));
}

/// Returns the scroll that a drag with the pointer at `at` asks of the area `bounds`, on one axis.
pub(crate) fn drag_scroll(
    at: Point<Pixels>,
    bounds: Bounds<Pixels>,
    horizontal: bool,
) -> Point<Pixels> {
    let step = if horizontal {
        edge_step(at.x, bounds.left(), bounds.right())
    } else {
        edge_step(at.y, bounds.top(), bounds.bottom())
    }
    .unwrap_or_default();

    if horizontal {
        point(step, px(0.0))
    } else {
        point(px(0.0), step)
    }
}

/// Paints nothing and follows the pointer anywhere in the window while `active`, since it leaves
/// the item as soon as the item slides away. `on_frame` runs once per frame meanwhile, such as
/// to scroll while the pointer rests near an edge.
pub(crate) fn follow(
    active: bool,
    on_move: impl Fn(Point<Pixels>, &mut Window, &mut App) + 'static,
    on_up: impl Fn(Point<Pixels>, &mut Window, &mut App) + 'static,
    on_frame: Option<Rc<dyn Fn(&mut Window, &mut App)>>,
) -> impl IntoElement {
    let (on_move, on_up) = (Rc::new(on_move), Rc::new(on_up));

    canvas(
        |_, _, _| (),
        move |_, _, window, cx| {
            if !active {
                return;
            }

            if let Some(on_frame) = &on_frame {
                on_frame(window, cx);
                window.request_animation_frame();
            }

            let (on_move, on_up) = (on_move.clone(), on_up.clone());

            window.on_mouse_event(move |event: &MouseMoveEvent, phase, window, cx| {
                if phase == DispatchPhase::Capture {
                    on_move(event.position, window, cx);
                }
            });
            window.on_mouse_event(move |event: &MouseUpEvent, phase, window, cx| {
                if phase == DispatchPhase::Capture && event.button == MouseButton::Left {
                    on_up(event.position, window, cx);
                }
            });
        },
    )
    .absolute()
    .top_0()
    .left_0()
    .size_full()
}

/// The ghost that follows the pointer.
pub(crate) fn ghost(grab: Grab, cx: &App, content: impl IntoElement) -> impl IntoElement {
    deferred(
        anchored().position(grab.ghost_origin()).child(
            floating(cx)
                .w(grab.size.width)
                .h(grab.size.height)
                .flex()
                .child(content),
        ),
    )
    .with_priority(POPUP_PRIORITY)
}

/// The dashed slot that shows where a dragged item will land.
pub(crate) fn slot_marker(cx: &App) -> gpui::Div {
    div()
        .absolute()
        .inset(px(4.0))
        .border_1()
        .border_dashed()
        .border_color(cx.theme().colors.line_strong)
}

#[derive(Clone, Copy, PartialEq)]
enum Lift {
    Keyboard,
    Pointer(Grab),
}

#[derive(Clone, PartialEq)]
struct Drag {
    from: usize,
    key: SharedString,
    lift: Lift,
    over: usize,
}

#[derive(Default)]
struct State {
    drag: Option<Drag>,
    message: Option<(SharedString, SharedString)>,
    scroll: ScrollHandle,
    slots: Slots,
}

impl PartialEq for Grab {
    fn eq(&self, other: &Self) -> bool {
        self.at == other.at && self.start == other.start
    }
}

/// A list whose items are reordered by dragging them or with the keyboard.
///
/// The app owns the items: pass them with `items` and save the order from `on_items_change`.
/// A ghost follows the pointer and a dashed slot shows where the item will land. Focus an item
/// (or its grip with `handle`), press Space to pick it up, the arrow keys to move it, Space to
/// drop it and Escape to cancel. The new position goes into the accessible name of the item, as
/// there is no live region to announce it.
#[derive(IntoElement)]
pub struct Sortable<T: Clone + 'static> {
    id: ElementId,
    disabled: bool,
    handle: bool,
    item_id: Rc<dyn Fn(&T) -> SharedString>,
    item_label: Option<Rc<dyn Fn(&T) -> SharedString>>,
    items: Rc<[T]>,
    label: Option<SharedString>,
    layout: SortableLayout,
    locked: Option<Rc<dyn Fn(&T) -> bool>>,
    max_height: Option<Pixels>,
    min_width: Pixels,
    on_items_change: Option<ItemsHandler<T>>,
    render_item: Option<Rc<dyn Fn(&T, &mut Window, &mut App) -> AnyElement>>,
    scroll: Option<ScrollHandle>,
}

impl<T: Clone + 'static> Sortable<T> {
    /// `item_id` must give each item an id that is unique in the list and stays the same when it
    /// moves.
    pub fn new(id: impl Into<ElementId>, item_id: impl Fn(&T) -> SharedString + 'static) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            handle: false,
            item_id: Rc::new(item_id),
            item_label: None,
            items: Rc::from([]),
            label: None,
            layout: SortableLayout::Vertical,
            locked: None,
            max_height: None,
            min_width: px(160.0),
            on_items_change: None,
            render_item: None,
            scroll: None,
        }
    }

    /// Turns dragging off.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Drag only by the grip on the left. Use it when items have buttons or links.
    pub fn handle(mut self, handle: bool) -> Self {
        self.handle = handle;
        self
    }

    /// Sets the name of an item for screen readers. Default: its id.
    pub fn item_label(mut self, item_label: impl Fn(&T) -> SharedString + 'static) -> Self {
        self.item_label = Some(Rc::new(item_label));
        self
    }

    pub fn items(mut self, items: impl Into<Rc<[T]>>) -> Self {
        self.items = items.into();
        self
    }

    /// Names the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn layout(mut self, layout: SortableLayout) -> Self {
        self.layout = layout;
        self
    }

    /// Items that cannot be picked up or passed, shown dimmed with a lock in the handle column.
    /// They must be last in the list; the others stop before them.
    pub fn locked(mut self, locked: impl Fn(&T) -> bool + 'static) -> Self {
        self.locked = Some(Rc::new(locked));
        self
    }

    /// Limits the height of the list, which then scrolls, also by itself while an item is dragged
    /// near its top or bottom edge.
    pub fn max_height(mut self, max_height: Pixels) -> Self {
        self.max_height = Some(max_height);
        self
    }

    /// Sets the least width of a cell in the `Grid` layout. Default 160px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }

    /// Gets the items in their new order, as soon as one is dropped in another place.
    pub fn on_items_change(
        mut self,
        handler: impl Fn(Vec<T>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_items_change = Some(Rc::new(handler));
        self
    }

    /// The handle of the scrollable area the list is in, when the app has one. A drag near its
    /// edges scrolls it. Not needed with `max_height`, or in a `Horizontal` list, which scroll
    /// by themselves.
    pub fn scroll_with(mut self, scroll: &ScrollHandle) -> Self {
        self.scroll = Some(scroll.clone());
        self
    }

    pub fn render_item(
        mut self,
        render: impl Fn(&T, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.render_item = Some(Rc::new(render));
        self
    }
}

impl<T: Clone + 'static> RenderOnce for Sortable<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State::default());
        let count = self.items.len();
        let layout = self.layout;
        let locked: Vec<bool> = self
            .items
            .iter()
            .map(|item| self.locked.as_ref().is_some_and(|locked| locked(item)))
            .collect();
        let max_over = locked
            .iter()
            .position(|&is_locked| is_locked)
            .unwrap_or(count)
            .saturating_sub(1);
        let keys: Vec<SharedString> = self.items.iter().map(|item| (self.item_id)(item)).collect();
        let name_of = |index: usize| match &self.item_label {
            Some(label) => label(&self.items[index]),
            None => keys[index].clone(),
        };
        let slots = state.read(cx).slots.clone();
        let area_scroll = self
            .scroll
            .clone()
            .unwrap_or_else(|| state.read(cx).scroll.clone());
        let stored = state.read(cx).drag.clone();
        let drag = stored.clone().and_then(|drag| {
            let from = keys.iter().position(|key| *key == drag.key)?;
            let focus = window
                .use_keyed_state(
                    (self.id.clone(), format!("focus-{}", drag.key)),
                    cx,
                    |_, cx| cx.focus_handle(),
                )
                .read(cx)
                .clone();
            let lost_focus = drag.lift == Lift::Keyboard && !focus.is_focused(window);

            if self.disabled || locked[from] || lost_focus {
                return None;
            }

            let over = (drag.over as isize + from as isize - drag.from as isize)
                .clamp(0, max_over as isize) as usize;

            Some(Drag { from, over, ..drag })
        });
        let message = state.read(cx).message.clone();

        if drag != stored {
            let current = drag.clone();

            state.update(cx, |state, _| state.drag = current);
        }

        let order: Vec<usize> = match &drag {
            Some(drag) => move_item(&(0..count).collect::<Vec<_>>(), drag.from, drag.over),
            None => (0..count).collect(),
        };

        slots.borrow_mut().resize(count, Bounds::default());

        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let pointer = drag.as_ref().and_then(|drag| match drag.lift {
            Lift::Pointer(grab) if grab.moved => Some(grab),
            _ => None,
        });

        let commit: Rc<dyn Fn(usize, usize, &mut Window, &mut App)> = {
            let items = self.items.clone();
            let handler = self.on_items_change.clone();
            let state = state.clone();
            let names: Vec<SharedString> = (0..count).map(&name_of).collect();

            Rc::new(move |from, to, window, cx| {
                let (Some(name), true) = (names.get(from), to < names.len()) else {
                    state.update(cx, |state, cx| {
                        state.drag = None;
                        cx.notify();
                    });
                    return;
                };
                let name = name.to_string();
                let message = if from == to {
                    cx.text_with(Text::SortableDropped, &[("name", &name)])
                } else {
                    cx.text_with(
                        Text::SortableMoved,
                        &[("name", &name), ("pos", &(to + 1)), ("n", &items.len())],
                    )
                };

                state.update(cx, |state, cx| {
                    state.drag = None;
                    state.message = Some((names[from].clone(), message));
                    cx.notify();
                });

                if let (Some(handler), true) = (&handler, from != to) {
                    handler(move_item(&items, from, to), window, cx);
                }
            })
        };

        let tracker = {
            let (moving, releasing) = (state.clone(), state.clone());
            let (moving_slots, commit) = (slots.clone(), commit.clone());
            let framing = (state.clone(), slots.clone(), area_scroll.clone());

            follow(
                pointer.is_some()
                    || matches!(
                        drag,
                        Some(Drag {
                            lift: Lift::Pointer(_),
                            ..
                        })
                    ),
                move |at, _, cx| {
                    moving.update(cx, |state, cx| {
                        let Some(drag) = state.drag.as_mut() else {
                            return;
                        };
                        let Lift::Pointer(grab) = &mut drag.lift else {
                            return;
                        };

                        if grab.to(at) {
                            drag.over = nearest(layout, &moving_slots.borrow(), at).min(max_over);
                        }

                        cx.notify();
                    });
                },
                move |_, window, cx| {
                    let Some(drag) = releasing.read(cx).drag.clone() else {
                        return;
                    };
                    let Lift::Pointer(grab) = drag.lift else {
                        return;
                    };

                    if grab.moved {
                        commit(drag.from, drag.over, window, cx);
                    } else {
                        releasing.update(cx, |state, cx| {
                            state.drag = None;
                            cx.notify();
                        });
                    }
                },
                Some(Rc::new(move |_, cx| {
                    let (state, slots, area) = &framing;
                    let Some(Drag {
                        lift: Lift::Pointer(grab),
                        ..
                    }) = state.read(cx).drag.clone()
                    else {
                        return;
                    };
                    let delta =
                        drag_scroll(grab.at, area.bounds(), layout == SortableLayout::Horizontal);

                    if !grab.moved || delta == point(px(0.0), px(0.0)) {
                        return;
                    }

                    scroll_by(area, delta);
                    state.update(cx, |state, cx| {
                        if let Some(drag) = state.drag.as_mut() {
                            drag.over = nearest(layout, &slots.borrow(), grab.at).min(max_over);
                        }

                        cx.notify();
                    });
                })),
            )
        };

        let content = |index: usize, window: &mut Window, cx: &mut App| {
            let item = &self.items[index];

            div()
                .flex()
                .flex_1()
                .items_center()
                .gap(tokens::SPACE_3)
                .min_w_0()
                .py(tokens::SPACE_3)
                .pr(tokens::SPACE_4)
                .when(!self.handle, |content| content.pl(tokens::SPACE_4))
                .child(match &self.render_item {
                    Some(render) => render(item, window, cx),
                    None => name_of(index).into_any_element(),
                })
        };

        let rows: Vec<AnyElement> = order
            .iter()
            .enumerate()
            .map(|(position, &index)| {
                let key = keys[index].clone();
                let is_locked = locked[index];
                let is_dragged = drag.as_ref().is_some_and(|drag| drag.key == key);
                let is_lifted =
                    is_dragged && matches!(drag.as_ref().map(|d| d.lift), Some(Lift::Keyboard));
                let is_placeholder = is_dragged && !is_lifted && pointer.is_some();
                let focus = window
                    .use_keyed_state((self.id.clone(), format!("focus-{key}")), cx, |_, cx| {
                        cx.focus_handle()
                    })
                    .read(cx)
                    .clone();
                let shows_focus =
                    focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                let available = !self.disabled && !is_locked;
                let name = name_of(index);
                let label: SharedString = match &message {
                    Some((owner, text)) if *owner == key => text.clone(),
                    _ => cx.text_with(
                        Text::SortablePosition,
                        &[
                            ("name", &name.to_string()),
                            ("pos", &(index + 1)),
                            ("n", &count),
                        ],
                    ),
                };

                let grab_target = {
                    let (state, slots, focus) = (state.clone(), slots.clone(), focus.clone());
                    let key = key.clone();

                    move |event: &gpui::MouseDownEvent, window: &mut Window, cx: &mut App| {
                        let bounds = slots.borrow()[index];

                        focus.focus(window, cx);
                        state.update(cx, |state, cx| {
                            state.message = None;
                            state.drag = Some(Drag {
                                from: index,
                                key: key.clone(),
                                lift: Lift::Pointer(Grab::new(event.position, bounds)),
                                over: index,
                            });
                            cx.notify();
                        });
                    }
                };

                let on_key = {
                    let (state, slots, commit, focus) =
                        (state.clone(), slots.clone(), commit.clone(), focus.clone());
                    let (key, name) = (key.clone(), name.to_string());

                    move |event: &KeyDownEvent, window: &mut Window, cx: &mut App| {
                        if !focus.is_focused(window) {
                            return;
                        }

                        let current = state.read(cx).drag.clone();
                        let keyboard = current
                            .as_ref()
                            .filter(|drag| drag.lift == Lift::Keyboard)
                            .cloned();
                        let pressed = event.keystroke.key.as_str();

                        match (pressed, keyboard) {
                            ("space" | "enter", Some(drag)) => {
                                commit(drag.from, drag.over, window, cx);
                            }
                            ("space" | "enter", None) => {
                                let text = cx.text_with(
                                    Text::SortablePickedKeyboard,
                                    &[("name", &name), ("pos", &(index + 1)), ("n", &count)],
                                );

                                state.update(cx, |state, cx| {
                                    state.message = Some((key.clone(), text));
                                    state.drag = Some(Drag {
                                        from: index,
                                        key: key.clone(),
                                        lift: Lift::Keyboard,
                                        over: index,
                                    });
                                    cx.notify();
                                });
                            }
                            ("escape" | "tab", Some(_)) => {
                                let text = cx.text(Text::SortableCancelled);

                                state.update(cx, |state, cx| {
                                    state.drag = None;
                                    state.message = Some((key.clone(), text));
                                    cx.notify();
                                });

                                if pressed == "tab" {
                                    return;
                                }
                            }
                            (_, Some(drag)) => {
                                let columns = match layout {
                                    SortableLayout::Grid => grid_columns(&slots.borrow()),
                                    _ => 1,
                                };
                                let Some(step) = arrow_step(pressed, layout, columns) else {
                                    return;
                                };
                                let over = (drag.over as isize + step).clamp(0, max_over as isize)
                                    as usize;
                                let text = cx.text_with(
                                    Text::SortablePosition,
                                    &[("name", &name), ("pos", &(over + 1)), ("n", &count)],
                                );

                                state.update(cx, |state, cx| {
                                    if let Some(drag) = state.drag.as_mut() {
                                        drag.over = over;
                                    }

                                    state.message = Some((key.clone(), text));
                                    cx.notify();
                                });
                            }
                            _ => return,
                        }

                        cx.stop_propagation();
                    }
                };

                let measure = {
                    let slots = slots.clone();

                    canvas(
                        move |bounds, _, _| {
                            if let Some(slot) = slots.borrow_mut().get_mut(position) {
                                *slot = bounds;
                            }
                        },
                        |_, _, _, _| (),
                    )
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                };

                let body = content(index, window, cx);
                let (background, text_color) = if is_locked {
                    (colors.surface, colors.ink_muted)
                } else if is_placeholder {
                    (colors.surface, colors.ink)
                } else if is_lifted {
                    (colors.surface_hover, colors.ink)
                } else {
                    (colors.bg, colors.ink)
                };
                let grip_part: Option<AnyElement> = self.handle.then(|| {
                    let focus = focus.clone();
                    if is_locked {
                        div()
                            .id((self.id.clone(), format!("lock-{key}")))
                            .flex()
                            .role(Role::Image)
                            .aria_label(cx.text(Text::SortableLocked))
                            .child(grip(IconName::Lock, cx))
                            .into_any_element()
                    } else {
                        let part = grip_handle(
                            IconName::DragIndicator,
                            (self.id.clone(), format!("grip-{key}")),
                            window,
                            cx,
                        )
                        .role(Role::Button)
                        .aria_label(
                            cx.text_with(Text::SortableReorder, &[("name", &name.to_string())]),
                        )
                        .aria_description(cx.text(Text::SortableHelp))
                        .when(available, |part| {
                            part.track_focus(&focus.tab_stop(true))
                                .cursor(CursorStyle::OpenHand)
                                .on_mouse_down(MouseButton::Left, grab_target.clone())
                                .on_key_down(on_key.clone())
                        });

                        part.into_any_element()
                    }
                });

                let mut item = div()
                    .id((self.id.clone(), format!("item-{key}")))
                    .relative()
                    .flex()
                    .items_stretch()
                    .min_w_0()
                    .bg(background)
                    .text_color(text_color)
                    .text_size(density.text_size())
                    .line_height(px(20.0))
                    .aria_label(label)
                    .when(!self.handle && available, |item| {
                        item.role(Role::Button)
                            .aria_description(cx.text(Text::SortableHelp))
                            .track_focus(&focus.tab_stop(true))
                            .cursor(CursorStyle::OpenHand)
                            .on_mouse_down(MouseButton::Left, grab_target.clone())
                            .on_key_down(on_key.clone())
                    })
                    .when(position > 0 && layout == SortableLayout::Vertical, |item| {
                        item.border_t_1().border_color(colors.line)
                    })
                    .when(
                        position > 0 && layout == SortableLayout::Horizontal,
                        |item| item.border_l_1().border_color(colors.line),
                    )
                    .when(layout == SortableLayout::Grid, |item| {
                        item.border_r_1()
                            .border_b_1()
                            .border_color(colors.line)
                            .flex_grow(1.0)
                            .flex_basis(self.min_width)
                            .min_w(self.min_width)
                    })
                    .when(layout == SortableLayout::Horizontal, |item| {
                        item.flex_none()
                    })
                    .child(measure)
                    .children(grip_part);

                item = if is_placeholder {
                    item.child(div().flex_1().invisible().child(body))
                        .child(slot_marker(cx))
                } else {
                    item.child(body)
                };

                if is_lifted {
                    item = item.child(
                        div()
                            .absolute()
                            .inset_0()
                            .border_2()
                            .border_color(colors.ink),
                    );
                } else if shows_focus {
                    item = item.child(cell_ring(
                        // The list scrolls along a horizontal layout and clips what is past its
                        // frame.
                        match layout {
                            SortableLayout::Vertical | SortableLayout::Grid => Edges::all(true),
                            SortableLayout::Horizontal => Edges {
                                top: false,
                                right: position + 1 < count,
                                bottom: false,
                                left: position > 0,
                            },
                        },
                        cx,
                    ));
                }

                item.into_any_element()
            })
            .collect();

        let ghost_part = pointer.map(|grab| {
            let index = drag.as_ref().map_or(0, |drag| drag.from);
            let body = content(index, window, cx);
            let row = div()
                .flex()
                .flex_1()
                .items_stretch()
                .text_size(density.text_size())
                .line_height(px(20.0))
                .when(self.handle, |row| {
                    row.child(grip(IconName::DragIndicator, cx))
                })
                .child(body);

            ghost(grab, cx, row)
        });

        div()
            .id(self.id.clone())
            .relative()
            .w_full()
            .child(
                div()
                    .id((self.id.clone(), "list"))
                    .role(Role::List)
                    .when(
                        self.max_height.is_some() || layout == SortableLayout::Horizontal,
                        |list| list.track_scroll(&area_scroll),
                    )
                    .when_some(self.max_height, |list, max| {
                        list.max_h(max).overflow_y_scroll()
                    })
                    .when_some(self.label.clone(), |list, label| list.aria_label(label))
                    .flex()
                    .when(layout == SortableLayout::Vertical, |list| {
                        list.flex_col().border_1().border_color(colors.line)
                    })
                    .when(layout == SortableLayout::Horizontal, |list| {
                        list.overflow_x_scroll()
                            .border_1()
                            .border_color(colors.line)
                    })
                    .when(layout == SortableLayout::Grid, |list| {
                        list.flex_wrap()
                            .border_t_1()
                            .border_l_1()
                            .border_color(colors.line)
                    })
                    .children(rows),
            )
            .child(tracker)
            .children(ghost_part)
    }
}
