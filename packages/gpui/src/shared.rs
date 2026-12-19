use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{KeyDownEvent, Keystroke};
use gpui::{
    AnyElement, App, Bounds, Div, Element, ElementId, FocusHandle, FontFeatures, Global, GlobalElementId, Hsla,
    DispatchPhase, InspectorElementId, IntoElement, LayoutId, MouseDownEvent,
    PathBuilder, Pixels, Rgba, Window, WindowId, canvas, div, point, prelude::*, px,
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

/// The colour `time` of the way from `from` to `to`, for a fade like a CSS `transition`.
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

/// The 2px focus ring, 1px outside an element with a border of `border` px.
/// Add it as the last child of a `relative()` element, only while it has keyboard focus.
pub(crate) fn focus_ring(border: Pixels, cx: &App) -> Div {
    div()
        .absolute()
        .inset(-(border + px(3.0)))
        .border_2()
        .border_color(cx.theme().colors.focus)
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
/// the window gets a mouse press this is true too. It needs [`pointer_tracker`] in the window, which the toaster adds.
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

/// Like [`raised`], for a focus ring. It paints above dialogs and popups, which are deferred
/// too, or a ring on a control inside them would be covered.
pub(crate) fn raised_ring(child: impl IntoElement) -> Raised {
    Raised {
        child: Some(child.into_any_element()),
        priority: POPUP_PRIORITY + 1,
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

/// The box of a floating layer: popovers, menus and pickers. A press inside it is not a press
/// outside the layers below it, such as the panel of a popover that holds a select.
pub(crate) fn floating(cx: &App) -> Div {
    let theme = cx.theme();

    div()
        .occlude()
        .border_1()
        .border_color(theme.colors.line_strong)
        .bg(theme.colors.bg)
        .text_color(theme.colors.ink)
        .font_family(tokens::FONT_SANS)
        .shadow(tokens::shadow_pop(theme.appearance))
        .capture_any_mouse_down(|_, window, cx| note_press(Press::Inside, window, cx))
}

/// A floating box that runs `dismiss` on a press outside it, unless the press landed in a
/// floating box drawn after it, which is a layer opened from inside it.
pub(crate) fn dismissable(
    cx: &App,
    dismiss: impl Fn(&mut Window, &mut App) + 'static,
) -> Div {
    let dismiss: Dismiss = Rc::new(dismiss);

    floating(cx).on_mouse_down_out(move |_, window, cx| {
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
        let covered = seen[index + 1..].iter().any(|later| matches!(later, Press::Inside));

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

/// A thin square scrollbar, as `.gds-scroll`. Add it as the last child of the `relative()`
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
                .thumb(|style| style.bg(thumb).width(px(6.0)).inset(px(1.0)).radius(px(0.0)))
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
    let opened = window.use_keyed_state((id.clone(), "opened"), cx, |_, _| (Instant::now(), Cell::new(false)));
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

/// Key contexts that make a key press typing or choosing, or that mean another layer owns the keyboard:
/// `Input` (every text field and text area), `NumberInput`, `TimeField`, `Combobox`, `Select` and
/// `ColorPicker` are controls where keys type or pick; `Form` is anything inside a form; `Dialog`,
/// `Sheet` and `PopoverContent` are the open layers. A closed popover's trigger is `Popover`, which is not
/// listed, so a focused trigger button does not block shortcuts.
const TYPING_CONTEXTS: [&str; 11] = [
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

/// Whether a key press must not run a single-key shortcut, so nobody loses work. It is true with
/// Ctrl, Alt or Cmd held, and while focus is in a text field, in a [`Form`](crate::Form) or in an open
/// layer. Shift is allowed (`?` needs it). Ctrl with Alt (AltGr on Windows and Linux) and Option on
/// macOS are allowed when they type one character, as several layouts type `?`, `/` or `@` that way.
/// Ctrl or Cmd with a letter is always a command. See [`ignores_shortcut`] for a key down event.
pub fn ignores_key(keystroke: &Keystroke, window: &Window) -> bool {
    let modifiers = keystroke.modifiers;
    let types_character = keystroke
        .key_char
        .as_deref()
        .is_some_and(|text| text.chars().count() == 1 && !text.chars().any(char::is_control));
    let alt_gr = modifiers.control && modifiers.alt && types_character;
    let option = cfg!(target_os = "macos") && modifiers.alt && !modifiers.control && types_character;

    if modifiers.platform || modifiers.function {
        return true;
    }

    if (modifiers.control || modifiers.alt) && !alt_gr && !option {
        return true;
    }

    window
        .context_stack()
        .iter()
        .any(|context| TYPING_CONTEXTS.iter().any(|name| context.contains(name)))
}

/// [`ignores_key`] for a key down event, which is also true for a key held down. Call it first in
/// the `on_key_down` of any single-key shortcut such as "G D" or "N".
pub fn ignores_shortcut(event: &KeyDownEvent, window: &Window) -> bool {
    event.is_held || ignores_key(&event.keystroke, window)
}
