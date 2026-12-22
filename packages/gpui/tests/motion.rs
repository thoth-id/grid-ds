use gpui::{
    Bounds, Context, Hsla, IntoElement, Modifiers, Pixels, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px, red,
};
use grid_gpui::{
    ActiveTheme, Appearance, Button, Density, Dialog, DialogContent, InputCheckbox, OpenHandle,
    Popover, Theme,
};
use std::time::Duration;

/// The layers use the emphasized easing, which has covered most of the way at 60ms: sample
/// early to catch the offset on its way. Layout rounds it to half a pixel.
const EARLY: u64 = 20;
const PROBE_WIDTH: f32 = 40.0;
const PROBE_HEIGHT: f32 = 20.0;

#[derive(Clone, Copy)]
enum Layer {
    Dialog,
    Popover,
}

struct View {
    handle: OpenHandle,
    layer: Layer,
}

fn probe() -> impl IntoElement {
    div()
        .debug_selector(|| "probe".into())
        .bg(red())
        .w(px(PROBE_WIDTH))
        .h(px(PROBE_HEIGHT))
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        match self.layer {
            Layer::Dialog => div().size_full().child(
                Dialog::new("dialog")
                    .handle(&self.handle)
                    .label("Dialog")
                    .trigger(Button::new("trigger", "Open"))
                    .child(
                        DialogContent::new()
                            .child(probe())
                            .child(Button::new("inside", "Inside")),
                    ),
            ),
            Layer::Popover => div().size_full().child(
                Popover::new("popover").trigger(Button::new("trigger", "Open"))
                    .handle(&self.handle)
                    .child(probe()),
            ),
        }
    }
}

struct Pair {
    clicks: usize,
    checked: bool,
}

impl Render for Pair {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .child(
                div().debug_selector(|| "button".into()).w(px(120.0)).child(
                    Button::new("save", "Save")
                        .block(true)
                        .on_click(cx.listener(|pair, _, _, _| pair.clicks += 1)),
                ),
            )
            .child(
                div()
                    .debug_selector(|| "checkbox".into())
                    .absolute()
                    .top(px(100.0))
                    .left(px(0.0))
                    .child(
                        InputCheckbox::new("terms")
                            .checked(self.checked)
                            .on_checked_change({
                                let pair = cx.entity();

                                move |checked, _, cx| {
                                    pair.update(cx, |pair, cx| {
                                        pair.checked = checked;
                                        cx.notify();
                                    })
                                }
                            }),
                    ),
            )
    }
}

fn init(cx: &mut TestAppContext, reduce_motion: bool) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        cx.set_reduce_motion(reduce_motion);
    });
}

fn open_layer(
    cx: &mut TestAppContext,
    layer: Layer,
    reduce_motion: bool,
) -> (OpenHandle, &mut VisualTestContext) {
    init(cx, reduce_motion);
    let handle = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let handle = handle.clone();

        move |_, _| View { handle, layer }
    });

    settle(cx);

    (handle, cx)
}

fn open_pair(
    cx: &mut TestAppContext,
    reduce_motion: bool,
) -> (gpui::Entity<Pair>, &mut VisualTestContext) {
    init(cx, reduce_motion);
    let (pair, cx) = cx.add_window_view(|_, _| Pair {
        clicks: 0,
        checked: false,
    });

    settle(cx);

    (pair, cx)
}

fn draw(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        draw(cx);
        cx.run_until_parked();
    }
}

/// Moves the test clock and paints the frame at that moment.
fn advance(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    cx.run_until_parked();
    draw(cx);
}

/// Opens the layer on the first frame: the clock has not moved since.
fn open_now(handle: &OpenHandle, cx: &mut VisualTestContext) {
    let handle = handle.clone();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
}

fn probe_bounds(cx: &mut VisualTestContext) -> Bounds<Pixels> {
    cx.debug_bounds("probe").expect("the probe is drawn")
}

/// The fill of the first quad painted inside the element behind `selector`, with the opacity of
/// its ancestors applied. That is the face of a button, the box of a checkbox, the probe itself.
fn fill(selector: &'static str, cx: &mut VisualTestContext) -> Hsla {
    let bounds = cx.debug_bounds(selector).expect("the element is drawn");

    cx.update(|window, _| {
        let scale = window.scale_factor();
        let (left, top) = (
            f32::from(bounds.left()) * scale,
            f32::from(bounds.top()) * scale,
        );
        let (right, bottom) = (
            f32::from(bounds.right()) * scale,
            f32::from(bounds.bottom()) * scale,
        );

        window
            .painted_quads()
            .iter()
            .find(|quad| {
                let origin = quad.bounds.origin;
                let size = quad.bounds.size;

                origin.x.0 >= left - 0.5
                    && origin.y.0 >= top - 0.5
                    && origin.x.0 + size.width.0 <= right + 0.5
                    && origin.y.0 + size.height.0 <= bottom + 0.5
            })
            .and_then(|quad| quad.background.as_solid())
            .expect("a quad is painted inside the element")
    })
}

fn rgba(color: Hsla) -> [f32; 4] {
    let rgba = gpui::Rgba::from(color);

    [rgba.r, rgba.g, rgba.b, rgba.a]
}

/// Strictly between two colours: different from both ends and inside the range on every channel.
fn assert_between(start: Hsla, middle: Hsla, end: Hsla) {
    let (start, middle, end) = (rgba(start), rgba(middle), rgba(end));

    assert_ne!(start, end, "the colours at both ends must differ");
    assert_ne!(middle, start, "still at the start colour");
    assert_ne!(middle, end, "already at the end colour");

    for channel in 0..4 {
        let (low, high) = if start[channel] < end[channel] {
            (start[channel], end[channel])
        } else {
            (end[channel], start[channel])
        };

        assert!(
            middle[channel] >= low - 0.002 && middle[channel] <= high + 0.002,
            "channel {channel} left the range: {start:?} {middle:?} {end:?}"
        );
    }
}

fn opens_and_enters(layer: Layer, cx: &mut TestAppContext) {
    let (handle, cx) = open_layer(cx, layer, false);

    open_now(&handle, cx);
    let first = probe_bounds(cx);
    let first_alpha = fill("probe", cx).a;

    advance(cx, EARLY);
    let middle = probe_bounds(cx);
    let middle_alpha = fill("probe", cx).a;

    advance(cx, 40 - EARLY);
    assert!(fill("probe", cx).a < 1.0, "still fading at 60ms");

    advance(cx, 160);
    let last = probe_bounds(cx);
    let last_alpha = fill("probe", cx).a;

    assert!(first.origin.y < last.origin.y, "starts above its place");
    assert!(
        middle.origin.y > first.origin.y && middle.origin.y < last.origin.y,
        "is on its way at {EARLY}ms: {first:?} {middle:?} {last:?}"
    );
    assert!(first_alpha < last_alpha, "starts partly transparent");
    assert!(
        middle_alpha > first_alpha && middle_alpha < last_alpha,
        "fades on its way: {first_alpha} {middle_alpha} {last_alpha}"
    );
    assert!((last_alpha - 1.0).abs() < 0.001, "ends fully opaque");

    advance(cx, 200);
    assert_eq!(probe_bounds(cx), last, "stays at its place");
}

#[gpui::test]
fn a_dialog_fades_in_and_settles_at_its_place(cx: &mut TestAppContext) {
    opens_and_enters(Layer::Dialog, cx);
}

#[gpui::test]
fn a_popover_fades_in_and_settles_at_its_place(cx: &mut TestAppContext) {
    opens_and_enters(Layer::Popover, cx);
}

#[gpui::test]
fn a_popover_starts_two_pixels_above_its_place(cx: &mut TestAppContext) {
    let (handle, cx) = open_layer(cx, Layer::Popover, false);

    open_now(&handle, cx);
    let first = probe_bounds(cx);
    advance(cx, 200);
    let last = probe_bounds(cx);

    assert_eq!(last.origin.y - first.origin.y, px(2.0));
    assert_eq!(last.origin.x, first.origin.x);
}

fn reduced_motion_is_at_rest(layer: Layer, cx: &mut TestAppContext) {
    let (handle, cx) = open_layer(cx, layer, true);

    open_now(&handle, cx);
    let first = probe_bounds(cx);
    let first_alpha = fill("probe", cx).a;

    advance(cx, 200);

    assert_eq!(probe_bounds(cx), first);
    assert!(
        (first_alpha - 1.0).abs() < 0.001,
        "opaque on the first frame"
    );
    assert!((fill("probe", cx).a - first_alpha).abs() < 0.001);
}

#[gpui::test]
fn a_dialog_has_no_motion_when_it_is_reduced(cx: &mut TestAppContext) {
    reduced_motion_is_at_rest(Layer::Dialog, cx);
}

#[gpui::test]
fn a_popover_has_no_motion_when_it_is_reduced(cx: &mut TestAppContext) {
    reduced_motion_is_at_rest(Layer::Popover, cx);
}

/// The pointer starts at the window origin, over the button: park it elsewhere and let any
/// fade end.
fn park_pointer(cx: &mut VisualTestContext) {
    cx.simulate_mouse_move(point(px(300.0), px(300.0)), None, Modifiers::default());
    draw(cx);
    advance(cx, 200);
}

fn hover_button(cx: &mut VisualTestContext) {
    cx.simulate_mouse_move(point(px(20.0), px(18.0)), None, Modifiers::default());
    draw(cx);
}

#[gpui::test]
fn a_button_fades_to_its_hover_colour(cx: &mut TestAppContext) {
    let (_, cx) = open_pair(cx, false);
    park_pointer(cx);
    let rest = fill("button", cx);

    hover_button(cx);
    advance(cx, 60);
    let middle = fill("button", cx);
    advance(cx, 140);
    let hover = fill("button", cx);

    assert_between(rest, middle, hover);
}

#[gpui::test]
fn a_button_changes_colour_at_once_when_motion_is_reduced(cx: &mut TestAppContext) {
    let (_, cx) = open_pair(cx, true);
    park_pointer(cx);
    let rest = fill("button", cx);

    hover_button(cx);
    settle(cx);
    let first = fill("button", cx);
    advance(cx, 200);

    assert_ne!(first, rest);
    assert_eq!(fill("button", cx), first);
}

#[gpui::test]
fn a_click_during_the_fade_still_fires_once(cx: &mut TestAppContext) {
    let (pair, cx) = open_pair(cx, false);

    hover_button(cx);
    advance(cx, 60);
    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    advance(cx, 200);

    assert_eq!(pair.read_with(cx, |pair, _| pair.clicks), 1);
}

#[gpui::test]
fn a_click_without_hovering_first_fires_once(cx: &mut TestAppContext) {
    let (pair, cx) = open_pair(cx, false);

    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    advance(cx, 200);

    assert_eq!(pair.read_with(cx, |pair, _| pair.clicks), 1);
}

#[gpui::test]
fn a_checkbox_box_fades_between_off_and_on(cx: &mut TestAppContext) {
    let (pair, cx) = open_pair(cx, false);
    let off = fill("checkbox", cx);
    let bounds = cx.debug_bounds("checkbox").expect("the checkbox is drawn");

    cx.simulate_click(
        bounds.origin + point(px(8.0), px(8.0)),
        Modifiers::default(),
    );
    draw(cx);
    assert!(pair.read_with(cx, |pair, _| pair.checked));

    advance(cx, 60);
    let middle = fill("checkbox", cx);
    advance(cx, 140);
    let on = fill("checkbox", cx);

    assert_between(off, middle, on);
}

/// The alpha of the focus ring painted in the window, if there is one. Borders are painted as
/// quads filled with their colour; the scrim has the same colour and covers the whole window.
fn ring_alpha(cx: &mut VisualTestContext) -> Option<f32> {
    cx.update(|window, cx| {
        let focus = cx.theme().colors.focus;
        let viewport = window.viewport_size().width.scale(window.scale_factor()).0;

        window
            .painted_quads()
            .iter()
            .filter(|quad| quad.bounds.size.width.0 < viewport)
            .filter_map(|quad| quad.background.as_solid())
            .find(|color| (color.l - focus.l).abs() < 0.001 && (color.s - focus.s).abs() < 0.001)
            .map(|color| color.a)
    })
}

#[gpui::test]
fn the_focus_ring_in_a_dialog_fades_in_with_it(cx: &mut TestAppContext) {
    let (handle, cx) = open_layer(cx, Layer::Dialog, false);

    open_now(&handle, cx);
    let first = ring_alpha(cx);

    advance(cx, EARLY);
    let middle = ring_alpha(cx).expect("the first control shows its ring");

    advance(cx, 200);
    let last = ring_alpha(cx).expect("the ring stays");

    // A fully transparent quad is not painted at all.
    assert!(
        first.is_none_or(|alpha| alpha < 0.5),
        "starts as transparent as the dialog"
    );
    assert!(middle < 1.0, "fades with the dialog: {middle}");
    assert!((last - 1.0).abs() < 0.001, "ends opaque: {last}");
}
