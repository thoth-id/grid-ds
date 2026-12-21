//! Helpers that many components use: tabular digits, colour fades, change tracking and the
//! keyboard focus ring.

use crate::components::progress::emphasized;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::KeyContext;
use gpui::{
    AnyElement, App, Bounds, DispatchPhase, Div, Edges, Element, ElementId, Entity, FocusHandle,
    FontFeatures, Global, GlobalElementId, Hsla, InspectorElementId, InteractiveElement,
    IntoElement, LayoutId, MouseButton, MouseDownEvent, PathBuilder, Pixels, Rgba,
    StatefulInteractiveElement, Styled, Window, WindowId, canvas, div, hsla, point, prelude::*, px,
};
use gpui_base::{POPUP_PRIORITY, Scrollbar, ScrollbarAxis, ScrollbarHandle, ScrollbarMode};
use std::cell::Cell;
use std::collections::{HashMap, HashSet};
use std::rc::Rc;
use std::sync::Arc;
use std::time::{Duration, Instant};

/// Digits of one width, so numbers line up.
pub(crate) fn tabular() -> FontFeatures {
    FontFeatures(Arc::new(vec![("tnum".into(), 1)]))
}

/// How long a state change takes, like `--gds-fast` in the React CSS.
pub(crate) const FAST: Duration = Duration::from_millis(120);

/// Returns the colour `time` of the way from `from` to `to`, for a fade like a CSS `transition`.
pub(crate) fn mix(from: Hsla, to: Hsla, time: f32) -> Hsla {
    let (from, to) = (Rgba::from(from), Rgba::from(to));
    let lerp = |from: f32, to: f32| from + (to - from) * time;

    Rgba {
        r: lerp(from.r, to.r),
        g: lerp(from.g, to.g),
        b: lerp(from.b, to.b),
        a: lerp(from.a, to.a),
    }
    .into()
}

struct Change<T> {
    changes: usize,
    previous: T,
    value: T,
}

/// Follows a value across renders: the one before its last change, and how many changes there have
/// been. A control animates from `previous` when the count is above zero and keys the animation by
/// it, so a new change starts a new one.
pub(crate) fn changed<T: Copy + PartialEq + 'static>(
    window: &mut Window,
    cx: &mut App,
    id: impl Into<ElementId>,
    value: T,
) -> (T, usize) {
    let change = window.use_keyed_state(id, cx, |_, _| Change {
        changes: 0,
        previous: value,
        value,
    });

    change.update(cx, |change, _| {
        if change.value != value {
            change.previous = change.value;
            change.value = value;
            change.changes += 1;
        }

        (change.previous, change.changes)
    })
}

/// The colours of a control in one state.
#[derive(Clone, Copy)]
pub(crate) struct Tint {
    pub background: Hsla,
    pub border: Hsla,
    pub text: Hsla,
}

/// Like `mix`, but a fully transparent end takes the colour of the other one, as CSS fades
/// `transparent` without passing through black.
fn blend(from: Hsla, to: Hsla, time: f32) -> Hsla {
    if from.a == 0.0 {
        return mix(Hsla { a: 0.0, ..to }, to, time);
    }

    if to.a == 0.0 {
        return mix(from, Hsla { a: 0.0, ..from }, time);
    }

    mix(from, to, time)
}

#[derive(Default)]
struct Touch {
    from: [Option<Hsla>; 4],
    hovered: bool,
    level: usize,
    pressed: bool,
    previous: usize,
    shown: Rc<Cell<[Option<Hsla>; 4]>>,
    since: Option<Instant>,
    state: usize,
}

/// Fades a control between its resting, hovered and pressed colours over `FAST`, like the CSS
/// `transition` of its React twin. GPUI's own `.hover` and `.active` switch at once. A fade that
/// is reversed halfway starts from the colour on screen, as CSS does.
///
/// Create it before building the element, call [`Fade::track`] on the element and [`Fade::tint`]
/// or [`Fade::color`] on it. It draws frames while a fade runs and adds no element, so the element
/// keeps its click state.
pub(crate) struct Fade {
    from: [Option<Hsla>; 4],
    level: usize,
    previous: usize,
    progress: f32,
    shown: Rc<Cell<[Option<Hsla>; 4]>>,
    touch: Entity<Touch>,
}

impl Fade {
    pub(crate) fn new(id: impl Into<ElementId>, window: &mut Window, cx: &mut App) -> Self {
        Self::keyed(id, 0, window, cx)
    }

    /// Like [`Fade::new`], and fades again when `state` changes, for a control whose colours depend
    /// on it, such as a selected tab. The first render does not fade.
    pub(crate) fn keyed(
        id: impl Into<ElementId>,
        state: usize,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        let touch = window.use_keyed_state(id.into(), cx, |_, _| Touch {
            state,
            ..Touch::default()
        });
        let (hovered, pressed) = {
            let touch = touch.read(cx);

            (touch.hovered, touch.pressed)
        };
        let level = if pressed {
            2
        } else if hovered {
            1
        } else {
            0
        };

        touch.update(cx, |touch, _| {
            if touch.level != level || touch.state != state {
                touch.from = touch.shown.get();
                touch.previous = touch.level;
                touch.level = level;
                touch.state = state;
                touch.since = Some(Instant::now());
            }
        });

        let (from, previous, shown, since) = {
            let touch = touch.read(cx);

            (touch.from, touch.previous, touch.shown.clone(), touch.since)
        };
        let progress = match since {
            Some(since) if !cx.reduce_motion() => {
                (since.elapsed().as_secs_f32() / FAST.as_secs_f32()).min(1.0)
            }
            _ => 1.0,
        };

        if progress < 1.0 {
            window.request_animation_frame();
        }

        Self {
            from,
            level,
            previous,
            progress,
            shown,
            touch,
        }
    }

    /// Follows the pointer over the element.
    pub(crate) fn track<E: StatefulInteractiveElement>(&self, element: E) -> E {
        self.track_with(element, |_, _, _| {})
    }

    /// Like [`Fade::track`], and calls `on_hover` when the pointer enters or leaves, since an
    /// element has one hover listener.
    pub(crate) fn track_with<E: StatefulInteractiveElement>(
        &self,
        element: E,
        on_hover: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> E {
        let (hover, down, up, out) = (
            self.touch.clone(),
            self.touch.clone(),
            self.touch.clone(),
            self.touch.clone(),
        );
        let set = |touch: &Entity<Touch>, cx: &mut App, change: fn(&mut Touch)| {
            touch.update(cx, |touch, cx| {
                change(touch);
                cx.notify();
            });
        };

        element
            .on_hover(move |hovered, window, cx| {
                hover.update(cx, |touch, cx| {
                    touch.hovered = *hovered;
                    cx.notify();
                });
                on_hover(*hovered, window, cx);
            })
            .on_mouse_down(MouseButton::Left, move |_, _, cx| {
                set(&down, cx, |touch| touch.pressed = true);
            })
            .on_mouse_up(MouseButton::Left, move |_, _, cx| {
                set(&up, cx, |touch| touch.pressed = false);
            })
            .on_mouse_up_out(MouseButton::Left, move |_, _, cx| {
                set(&out, cx, |touch| touch.pressed = false);
            })
    }

    /// Returns the colour of one part of the control now, part of the way from the colour on
    /// screen while a fade runs. `slot` is 0 for the background, 1 for the border, 2 for the
    /// text and 3 for the opacity, and `colours` are the resting, hovered and pressed ones.
    fn channel(&self, slot: usize, colours: [Hsla; 3]) -> Hsla {
        let target = colours[self.level];
        let colour = if self.progress >= 1.0 {
            target
        } else {
            let from = self.from[slot].unwrap_or(colours[self.previous]);

            blend(from, target, emphasized(self.progress))
        };
        let mut shown = self.shown.get();

        shown[slot] = Some(colour);
        self.shown.set(shown);

        colour
    }

    /// Returns the colours of the current state, part of the way from the previous one while a
    /// fade runs. `tints` are the resting, hovered and pressed colours.
    pub(crate) fn shown(&self, tints: [Tint; 3]) -> Tint {
        Tint {
            background: self.channel(0, tints.map(|tint| tint.background)),
            border: self.channel(1, tints.map(|tint| tint.border)),
            text: self.channel(2, tints.map(|tint| tint.text)),
        }
    }

    /// Paints the element with the colours from [`Fade::shown`].
    pub(crate) fn tint<E: Styled>(&self, element: E, tints: [Tint; 3]) -> E {
        let shown = self.shown(tints);

        element
            .bg(shown.background)
            .border_color(shown.border)
            .text_color(shown.text)
    }

    /// Returns the opacity of the control now, part of the way from the one on screen while a fade
    /// runs. `values` are the resting, hovered and pressed ones.
    pub(crate) fn opacity(&self, values: [f32; 3]) -> f32 {
        self.channel(3, values.map(|a| hsla(0.0, 0.0, 0.0, a))).a
    }

    /// Returns one colour of the control now, for a part that [`Fade::tint`] does not paint, such as
    /// a text colour or an underline. A fade fades either one colour this way or `tint`, not both.
    pub(crate) fn color(&self, colours: [Hsla; 3]) -> Hsla {
        self.channel(0, colours)
    }
}

/// The fade of a part drawn on a canvas, which has no element to track the pointer, between two
/// colours. Keep it in a `memo` and call [`Glow::colour`] while painting.
#[derive(Default)]
pub(crate) struct Glow {
    from: f32,
    since: Option<Instant>,
    to: Option<f32>,
}

impl Glow {
    fn weight_and_progress(&self, reduced: bool) -> (f32, f32) {
        let to = self.to.unwrap_or(0.0);
        let progress = match self.since {
            Some(since) if !reduced => {
                (since.elapsed().as_secs_f32() / FAST.as_secs_f32()).min(1.0)
            }
            _ => 1.0,
        };

        if progress >= 1.0 {
            return (to, 1.0);
        }

        (
            self.from + (to - self.from) * emphasized(progress),
            progress,
        )
    }

    /// Returns how much of a part that shows only while `is_on` is there, from 0 to 1: it grows
    /// over `FAST` when `is_on` turns true, like a CSS `animation` on mount, and is 0 while it is
    /// off. The first call does not fade.
    pub(crate) fn appear(&mut self, is_on: bool, window: &mut Window, cx: &App) -> f32 {
        let first = self.to.is_none();

        if !is_on {
            *self = Self {
                to: Some(0.0),
                ..Self::default()
            };

            return 0.0;
        }

        if first {
            self.to = Some(1.0);
        } else if self.to != Some(1.0) {
            self.from = 0.0;
            self.to = Some(1.0);
            self.since = Some(Instant::now());
        }

        let (weight, progress) = self.weight_and_progress(cx.reduce_motion());

        if progress < 1.0 {
            window.request_animation_frame();
        }

        weight
    }

    /// Aims at `target`. A change of aim starts from the weight on screen. The first call just sets
    /// it.
    fn retarget(&mut self, target: f32, reduced: bool) {
        if self.to.is_none() {
            self.to = Some(target);
        } else if self.to != Some(target) {
            self.from = self.weight_and_progress(reduced).0;
            self.to = Some(target);
            self.since = Some(Instant::now());
        }
    }

    /// Returns `rest`, or `on` while `is_on`, part of the way while it fades. A reversal starts from
    /// the colour on screen. The first call does not fade.
    pub(crate) fn colour(
        &mut self,
        is_on: bool,
        rest: Hsla,
        on: Hsla,
        window: &mut Window,
        cx: &App,
    ) -> Hsla {
        let reduced = cx.reduce_motion();

        self.retarget(if is_on { 1.0 } else { 0.0 }, reduced);

        let (weight, progress) = self.weight_and_progress(reduced);

        if progress < 1.0 {
            window.request_animation_frame();
        }

        if weight <= 0.0 {
            rest
        } else if weight >= 1.0 {
            on
        } else {
            mix(rest, on, weight)
        }
    }
}

/// Returns the focus ring of an element with a border of `border` px, drawn inside it: the outer
/// 2px of the element in the focus colour, over its own border, and the next 1px in the page
/// colour so the ring stays apart from a fill. Nothing is drawn outside the element.
/// Add it as the last child of a `relative()` element, only while it has keyboard focus.
///
/// GPUI paints the border of an element after its children, so a ring that must cover a border
/// goes through [`raised_ring`]: this does it when `border` is not 0.
pub(crate) fn focus_ring(border: Pixels, cx: &App) -> AnyElement {
    let frame = focus_frame(border, cx);

    if border > px(0.0) {
        raised_ring(frame).into_any_element()
    } else {
        frame.into_any_element()
    }
}

/// The frame of [`focus_ring`], for a ring that needs its own placement or [`raised_ring`].
pub(crate) fn focus_frame(border: Pixels, cx: &App) -> Div {
    ring_in(border, cx.theme().colors.focus, cx)
}

/// Returns the focus ring of a cell of a collection with shared borders. A cell draws only some of
/// its lines and its neighbours or the container draw the rest, so the ring goes one pixel past the
/// box on each side of `lines`, over the line, and stops at the edge on the others. Like
/// [`focus_ring`], it is the last child of a `relative()` element.
pub(crate) fn cell_ring(lines: Edges<bool>, cx: &App) -> Raised {
    let past = |line: bool| px(if line { -1.0 } else { 0.0 });

    raised_ring(
        focus_frame(px(0.0), cx)
            .top(past(lines.top))
            .right(past(lines.right))
            .bottom(past(lines.bottom))
            .left(past(lines.left)),
    )
}

/// Like [`focus_frame`] in another colour, such as the danger colour of a field with an error.
pub(crate) fn ring_in(border: Pixels, color: impl Into<Hsla>, cx: &App) -> Div {
    div()
        .absolute()
        .inset(-border)
        .border_2()
        .border_color(color)
        .child(
            div()
                .absolute()
                .inset_0()
                .border_1()
                .border_color(cx.theme().colors.bg),
        )
}

/// The windows that have had mouse input, see [`keyboard_focus`].
#[derive(Default)]
struct PointerSeen(HashSet<WindowId>);

impl Global for PointerSeen {}

/// The element per window whose ring is forced on, see [`force_ring`].
#[derive(Default)]
struct ForcedRing(HashMap<WindowId, FocusHandle>);

impl Global for ForcedRing {}

/// Whether a focused control shows its focus ring. GPUI starts a window in mouse mode, so a layer
/// that is open at the start would show no ring until the first key press. Browsers show the ring
/// for focus moved by script before any pointer input, and a mouse move does not hide it, so until
/// the window gets a mouse press this is true too. It needs [`pointer_tracker`] in the window,
/// which the toaster adds.
pub fn keyboard_focus(window: &Window, cx: &App) -> bool {
    let id = window.window_handle().window_id();
    let forced = cx
        .try_global::<ForcedRing>()
        .and_then(|forced| forced.0.get(&id))
        .is_some_and(|forced| window.focused(cx).is_some_and(|focus| focus == *forced));

    forced
        || window.last_input_was_keyboard()
        || !cx
            .try_global::<PointerSeen>()
            .is_some_and(|seen| seen.0.contains(&window.window_handle().window_id()))
}

/// Shows the ring of the element that has focus now, whatever the last input was, until the next
/// mouse press in the window or until focus moves. A dialog uses it for its initial focus, as
/// browsers show `:focus-visible` there after a click on the trigger too.
pub(crate) fn force_ring(window: &mut Window, cx: &mut App) {
    let Some(focus) = window.focused(cx) else {
        return;
    };
    let id = window.window_handle().window_id();

    cx.default_global::<ForcedRing>().0.insert(id, focus);
    window.refresh();
}

/// Records the mouse presses of the window for [`keyboard_focus`] and [`force_ring`]. It sends no
/// input event: it only listens. Add it once per window, like [`after_draw`].
pub(crate) fn pointer_tracker() -> impl IntoElement {
    canvas(
        |_, _, _| {},
        |_, _, window, _| {
            let id = window.window_handle().window_id();
            window.on_mouse_event(move |_: &MouseDownEvent, phase, window, cx| {
                mark_pointer_seen(id, phase, window, cx);
            });
        },
    )
    .absolute()
    .top_0()
    .left_0()
    .size_0()
}

fn mark_pointer_seen(id: WindowId, phase: DispatchPhase, window: &mut Window, cx: &mut App) {
    if phase != DispatchPhase::Capture {
        return;
    }

    let seen = cx.default_global::<PointerSeen>().0.insert(id);
    let forced = cx.default_global::<ForcedRing>().0.remove(&id).is_some();

    if seen || forced {
        window.refresh();
    }
}

/// Paints `child` over the siblings that come after it, such as the border of a pressed item that
/// its neighbour overlaps. Unlike `deferred`, the child stays clipped by the panel it scrolls in.
/// Use it only for decoration: what it holds comes last in the Tab order of the window.
pub(crate) fn raised(child: impl IntoElement) -> Raised {
    Raised {
        child: Some(child.into_any_element()),
        priority: 0,
    }
}

/// Like [`raised`], but over the focus ring of a neighbour, for the 1px divider between two
/// filled items that share an edge.
pub(crate) fn raised_over_ring(child: impl IntoElement) -> Raised {
    Raised {
        child: Some(child.into_any_element()),
        priority: POPUP_PRIORITY + 2,
    }
}

/// Like [`raised`], for a focus ring. It paints above dialogs and popups, which are deferred
/// too, or a ring on a control inside them would be covered. It also paints over the border of
/// its own element, which GPUI draws after the children. A deferred draw loses the opacity of
/// its ancestors, so the ring takes the one of the layer that is fading in around it.
pub(crate) fn raised_ring(ring: Div) -> Raised {
    let opacity = LAYER_OPACITY.get();

    Raised {
        child: Some(
            ring.when(opacity < 1.0, |ring| ring.opacity(opacity))
                .into_any_element(),
        ),
        priority: POPUP_PRIORITY + 1,
    }
}

thread_local! {
    static LAYER_OPACITY: Cell<f32> = const { Cell::new(1.0) };
}

/// Multiplies the opacity that [`raised_ring`] gives the rings built from now until the end of
/// the enclosing [`layer_scope`]. Call it while a layer fades in, before its children render.
pub(crate) fn fade_layer(opacity: f32) {
    LAYER_OPACITY.set(LAYER_OPACITY.get() * opacity);
}

/// Restores the ring opacity after `child` lays out, so what [`fade_layer`] set inside it does
/// not reach the rest of the window. Components render while their parent lays out, so the rings
/// of a layer are built inside this scope.
pub(crate) fn layer_scope(child: AnyElement) -> LayerScope {
    LayerScope { child }
}

pub(crate) struct LayerScope {
    child: AnyElement,
}

impl Element for LayerScope {
    type RequestLayoutState = ();
    type PrepaintState = ();

    fn id(&self) -> Option<ElementId> {
        None
    }

    fn source_location(&self) -> Option<&'static std::panic::Location<'static>> {
        None
    }

    fn request_layout(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, ()) {
        let before = LAYER_OPACITY.get();
        let layout = self.child.request_layout(window, cx);

        LAYER_OPACITY.set(before);

        (layout, ())
    }

    fn prepaint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        self.child.prepaint(window, cx);
    }

    fn paint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        _prepaint: &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        self.child.paint(window, cx);
    }
}

pub(crate) struct Raised {
    child: Option<AnyElement>,
    priority: usize,
}

impl Element for Raised {
    type RequestLayoutState = ();
    type PrepaintState = ();

    fn id(&self) -> Option<ElementId> {
        None
    }

    fn source_location(&self) -> Option<&'static std::panic::Location<'static>> {
        None
    }

    fn request_layout(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, ()) {
        let child = self.child.as_mut().expect("layout runs before prepaint");

        (child.request_layout(window, cx), ())
    }

    fn prepaint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        window: &mut Window,
        _cx: &mut App,
    ) {
        if let Some(child) = self.child.take() {
            let mask = window.content_mask();

            window.defer_draw(child, window.element_offset(), self.priority, Some(mask));
        }
    }

    fn paint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        _prepaint: &mut (),
        _window: &mut Window,
        _cx: &mut App,
    ) {
    }
}

/// Runs `sync` after each draw. A list only finds out that it is back at its end while it lays
/// out, after the scroll event. Add it as a sibling after the list.
pub(crate) fn after_draw(sync: Rc<dyn Fn(&mut Window, &mut App)>) -> impl IntoElement {
    canvas(
        |_, _, _| {},
        move |_, _, window, cx| window.defer(cx, move |window, cx| sync(window, cx)),
    )
    .absolute()
    .top_0()
    .left_0()
    .size_0()
}

/// A box that is a layer: a press inside it is not a press outside the layers below it, such as
/// the panel of a popover that holds a select.
pub(crate) fn layered() -> Div {
    div()
        .occlude()
        .capture_any_mouse_down(|_, window, cx| note_press(Press::Inside, window, cx))
}

/// Returns the box of a floating layer: popovers, menus and pickers.
pub(crate) fn floating(cx: &App) -> Div {
    let theme = cx.theme();

    layered()
        .border_1()
        .border_color(theme.colors.line_strong)
        .bg(theme.colors.bg)
        .text_color(theme.colors.ink)
        .font_family(tokens::FONT_SANS)
        .shadow(tokens::shadow_pop(theme.appearance))
}

/// A floating box that runs `dismiss` on a press outside it, unless the press landed in a
/// floating box drawn after it, which is a layer opened from inside it.
pub(crate) fn dismissable(cx: &App, dismiss: impl Fn(&mut Window, &mut App) + 'static) -> Div {
    dismiss_outside(floating(cx), dismiss)
}

/// Like [`dismissable`], for a box the caller styles.
pub(crate) fn dismiss_outside(
    layer: Div,
    dismiss: impl Fn(&mut Window, &mut App) + 'static,
) -> Div {
    let dismiss: Dismiss = Rc::new(dismiss);

    layer.on_mouse_down_out(move |_, window, cx| {
        note_press(Press::Outside(dismiss.clone()), window, cx)
    })
}

type Dismiss = Rc<dyn Fn(&mut Window, &mut App)>;

enum Press {
    Inside,
    Outside(Dismiss),
}

/// What each floating box saw of the press being dispatched, in the order the boxes were drawn.
#[derive(Default)]
struct Presses {
    seen: Vec<Press>,
    resolving: bool,
}

impl Global for Presses {}

/// Listeners run outermost box first, so the verdict waits until all of them have seen the press.
fn note_press(press: Press, window: &mut Window, cx: &mut App) {
    let presses = cx.default_global::<Presses>();

    presses.seen.push(press);

    if !std::mem::replace(&mut presses.resolving, true) {
        window.defer(cx, resolve_presses);
    }
}

fn resolve_presses(window: &mut Window, cx: &mut App) {
    let presses = cx.default_global::<Presses>();
    let seen = std::mem::take(&mut presses.seen);

    presses.resolving = false;

    for (index, press) in seen.iter().enumerate() {
        let covered = seen[index + 1..]
            .iter()
            .any(|later| matches!(later, Press::Inside));

        if let Press::Outside(dismiss) = press
            && !covered
        {
            dismiss(window, cx);
        }
    }
}

/// The triangle of `arrow_drop_down`, turned up while the section is open. The icon font has no
/// glyph for the other way, and a glyph cannot be turned.
pub(crate) fn caret(is_open: bool, color: Hsla) -> impl IntoElement {
    let side: Pixels = px(16.0);

    canvas(
        |_, _, _| {},
        move |bounds: Bounds<Pixels>, _, window, _| {
            let (tip, base) = if is_open { (6.0, 9.333) } else { (10.0, 6.667) };
            let at = |x: f32, y: f32| bounds.origin + point(px(x), px(y));
            let mut triangle = PathBuilder::fill();

            triangle.move_to(at(4.667, base));
            triangle.line_to(at(8.0, tip));
            triangle.line_to(at(11.333, base));
            triangle.close();

            if let Ok(path) = triangle.build() {
                window.paint_path(path, color);
            }
        },
    )
    .flex_none()
    .size(side)
}

/// Returns a thin square scrollbar, as `.gds-scroll`. Add it as the last child of the `relative()`
/// element that holds the scrolling one.
pub(crate) fn scrollbar(
    handle: &(impl ScrollbarHandle + Clone),
    axis: ScrollbarAxis,
    cx: &App,
) -> Scrollbar {
    let colors = &cx.theme().colors;
    let (thumb, hover) = (colors.line_strong, colors.ink_muted);

    Scrollbar::new(handle)
        .axis(axis)
        .mode(ScrollbarMode::Scrolling)
        .styles(|styles| {
            styles
                .thumb(|style| {
                    style
                        .bg(thumb)
                        .width(px(6.0))
                        .inset(px(1.0))
                        .radius(px(0.0))
                })
                .thumb_hover(|style| style.bg(hover).width(px(6.0)))
                .thumb_active(|style| style.bg(hover).width(px(6.0)))
        })
}

/// How long a list that opens at its end keeps its scrollbar hidden. gpui-base starts a list at
/// offset 0 and counts the jump to the end as a scroll, which shows the thumb for its 2s idle time
/// and 0.5s fade.
const SETTLE: Duration = Duration::from_millis(3000);

/// [`scrollbar`] for a list that opens pinned to its end, hidden until it has settled there. Add it
/// like `scrollbar`, with the id of the component.
pub(crate) fn settling_scrollbar(
    id: &ElementId,
    handle: &(impl ScrollbarHandle + Clone),
    window: &mut Window,
    cx: &mut App,
) -> Div {
    let opened = window.use_keyed_state((id.clone(), "opened"), cx, |_, _| {
        (Instant::now(), Cell::new(false))
    });
    let (since, timed) = opened.read(cx);
    let wait = SETTLE.saturating_sub(since.elapsed());
    let bar = scrollbar(handle, ScrollbarAxis::Vertical, cx);

    if wait.is_zero() {
        return div().absolute().size_full().child(bar);
    }

    if !timed.replace(true) {
        let view = window.current_view();

        window
            .spawn(cx, async move |cx| {
                cx.background_executor().timer(wait).await;
                cx.update(|_, cx| cx.notify(view)).ok();
            })
            .detach();
    }

    div().absolute().size_full().opacity(0.0).child(bar)
}

/// Key contexts that make a key press typing or choosing, or that mean another layer owns the
/// keyboard: `Input` (every text field and text area), `NumberInput`, `TimeField`, `Combobox`,
/// `Select` and `ColorPicker` are controls where keys type or pick; `Form` is anything inside a
/// form; `Dialog`, `Sheet` and `PopoverContent` are the open layers. A closed popover's trigger is
/// `Popover`, which is not listed, so a focused trigger button does not block shortcuts.
pub(crate) const TYPING_CONTEXTS: [&str; 11] = [
    "Input",
    "NumberInput",
    "TimeField",
    "Combobox",
    "Select",
    "ColorPicker",
    "Form",
    "Dialog",
    "Sheet",
    "PopoverContent",
    "TextView",
];

/// The open layers among [`TYPING_CONTEXTS`].
pub(crate) const LAYER_CONTEXTS: [&str; 3] = ["Dialog", "Sheet", "PopoverContent"];

/// Whether focus is in a text field, in a [`Form`](crate::Form) or in an open layer, where a
/// single-key shortcut must not run so nobody loses work.
pub(crate) fn is_typing(stack: &[KeyContext]) -> bool {
    stack
        .iter()
        .any(|context| TYPING_CONTEXTS.iter().any(|name| context.contains(name)))
}

#[cfg(test)]
mod tests {
    use super::*;
    use gpui::{Context, Render, hsla};
    use std::cell::RefCell;

    #[test]
    fn blend_fades_from_transparent_without_passing_through_black() {
        let grey = hsla(0.0, 0.0, 0.8, 1.0);
        let half = blend(gpui::transparent_black(), grey, 0.5);
        let expected = Rgba::from(grey);
        let half = Rgba::from(half);

        assert!((half.r - expected.r).abs() < 1e-4);
        assert!((half.a - 0.5).abs() < 1e-4);
    }

    struct Probe {
        shown: Rc<Cell<f32>>,
        touch: Rc<RefCell<Option<Entity<Touch>>>>,
    }

    impl Render for Probe {
        fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
            let fade = Fade::new("probe", window, cx);
            let (black, white) = (hsla(0.0, 0.0, 0.0, 1.0), hsla(0.0, 0.0, 1.0, 1.0));
            let colour = fade.color([black, white, white]);

            self.shown.set(colour.l);
            *self.touch.borrow_mut() = Some(fade.touch.clone());

            fade.track(div().id("probe").size_full()).bg(colour)
        }
    }

    #[gpui::test]
    fn fade_reverses_from_the_colour_on_screen(cx: &mut gpui::TestAppContext) {
        cx.update(|cx| cx.set_reduce_motion(false));

        let shown = Rc::new(Cell::new(0.0));
        let touch = Rc::new(RefCell::new(None));
        let (_, cx) = cx.add_window_view(|_, _| Probe {
            shown: shown.clone(),
            touch: touch.clone(),
        });
        let redraw = |cx: &mut gpui::VisualTestContext| {
            cx.update(|window, _| window.refresh());
            cx.run_until_parked();
        };

        cx.simulate_mouse_move(point(px(10.0), px(10.0)), None, gpui::Modifiers::default());
        redraw(cx);

        let started = touch.borrow().clone().expect("rendered");

        cx.update(|_, cx| {
            started.update(cx, |touch, _| touch.since = Some(Instant::now() - FAST / 2));
        });
        redraw(cx);

        let halfway = shown.get();

        assert!(halfway > 0.1 && halfway < 0.99, "{halfway}");

        cx.simulate_mouse_move(
            point(px(500.0), px(500.0)),
            None,
            gpui::Modifiers::default(),
        );
        redraw(cx);

        assert!(
            (shown.get() - halfway).abs() < 0.15,
            "{} {halfway}",
            shown.get()
        );
    }

    #[test]
    fn glow_starts_a_reversal_from_the_weight_on_screen() {
        let mut glow = Glow::default();

        glow.retarget(0.0, false);
        glow.retarget(1.0, false);

        assert!(glow.weight_and_progress(false).0 < 1e-3);

        glow.since = Some(Instant::now() - FAST / 2);
        let halfway = glow.weight_and_progress(false).0;

        assert!(halfway > 0.5 && halfway < 1.0);

        glow.retarget(0.0, false);

        assert!((glow.from - halfway).abs() < 0.01);
        assert!(glow.weight_and_progress(false).0 <= glow.from);
    }

    #[test]
    fn glow_does_not_fade_on_the_first_call_or_with_reduced_motion() {
        let mut glow = Glow::default();

        glow.retarget(1.0, false);

        assert_eq!(glow.weight_and_progress(false), (1.0, 1.0));

        glow.retarget(0.0, true);

        assert_eq!(glow.weight_and_progress(true), (0.0, 1.0));
    }

    #[test]
    fn blend_reaches_both_ends() {
        let (a, b) = (hsla(0.1, 0.5, 0.2, 1.0), hsla(0.6, 0.5, 0.7, 1.0));

        let near = |x: Hsla, y: Hsla| {
            let (x, y) = (Rgba::from(x), Rgba::from(y));

            (x.r - y.r).abs() + (x.g - y.g).abs() + (x.b - y.b).abs() < 1e-4
        };

        assert!(near(blend(a, b, 0.0), a));
        assert!(near(blend(a, b, 1.0), b));
    }
}
