use gpui::{
    AppContext, Context, FocusHandle, IntoElement, Modifiers, MouseButton, Pixels, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{Appearance, BottomSheet, Button, Density, OpenHandle, Snap, Theme};
use std::cell::{Cell, RefCell};
use std::rc::Rc;
use std::time::Duration;

type Log = Rc<RefCell<Vec<usize>>>;

struct View {
    handle: OpenHandle,
    log: Log,
    start: usize,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let log = self.log.clone();

        div().size_full().child(
            BottomSheet::new("sheet", "Address")
                .handle(&self.handle)
                .snap_points([Snap::Px(200.0), Snap::Px(400.0)])
                .default_snap(self.start)
                .on_snap_change(move |index, _, _| log.borrow_mut().push(index))
                .child(div().child("Home")),
        )
    }
}

fn open(cx: &mut TestAppContext, start: usize) -> (OpenHandle, Log, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        // The sheet is measured on its first frame, before it has finished entering.
        cx.set_reduce_motion(true);
    });
    let handle = cx.update(OpenHandle::new);
    let log = Log::default();
    let window = cx.add_window({
        let (handle, log) = (handle.clone(), log.clone());

        move |window, cx| {
            let view = cx.new(|_| View { handle, log, start });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    (handle, log, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn is_open(handle: &OpenHandle, cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| handle.is_open(cx))
}

/// The middle of the handle, which sits at the top of a sheet `height` tall.
fn grab(cx: &mut VisualTestContext, height: f32) -> (Pixels, Pixels) {
    let size = cx.update(|window, _| window.viewport_size());

    (size.width / 2.0, size.height - px(height) + px(13.0))
}

fn drag(cx: &mut VisualTestContext, from: (Pixels, Pixels), by: f32, steps: u32, gap_ms: u64) {
    cx.simulate_mouse_down(
        point(from.0, from.1),
        MouseButton::Left,
        Modifiers::default(),
    );
    settle(cx);

    for step in 1..=steps {
        cx.executor().advance_clock(Duration::from_millis(gap_ms));
        cx.simulate_mouse_move(
            point(from.0, from.1 + px(by * step as f32 / steps as f32)),
            None,
            Modifiers::default(),
        );
        settle(cx);
    }

    let end = point(from.0, from.1 + px(by));

    cx.simulate_mouse_up(end, MouseButton::Left, Modifiers::default());
    settle(cx);
}

#[gpui::test]
fn dragging_up_slowly_snaps_to_the_nearest_taller_point(cx: &mut TestAppContext) {
    let (handle, log, cx) = open(cx, 0);
    let from = grab(cx, 200.0);

    drag(cx, from, -180.0, 6, 100);

    assert_eq!(*log.borrow(), [1]);
    assert!(is_open(&handle, cx));
}

#[gpui::test]
fn dragging_down_slowly_snaps_to_the_nearest_lower_point(cx: &mut TestAppContext) {
    let (handle, log, cx) = open(cx, 1);
    let from = grab(cx, 400.0);

    drag(cx, from, 250.0, 5, 400);

    assert_eq!(*log.borrow(), [0]);
    assert!(is_open(&handle, cx));
}

#[gpui::test]
fn dragging_nearer_to_closed_than_to_a_point_closes_it(cx: &mut TestAppContext) {
    let (handle, log, cx) = open(cx, 0);
    let from = grab(cx, 200.0);

    drag(cx, from, 170.0, 5, 100);

    assert!(log.borrow().is_empty());
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn a_fast_downward_flick_closes_it_even_when_barely_moved(cx: &mut TestAppContext) {
    let (handle, _, cx) = open(cx, 0);
    let from = grab(cx, 200.0);

    drag(cx, from, 30.0, 2, 1);

    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn a_click_on_the_handle_cycles_the_points(cx: &mut TestAppContext) {
    let (handle, log, cx) = open(cx, 0);
    let from = grab(cx, 200.0);

    cx.simulate_click(point(from.0, from.1), Modifiers::default());
    settle(cx);

    assert!(is_open(&handle, cx));
    assert_eq!(*log.borrow(), [1]);
}

#[gpui::test]
fn up_and_down_on_the_handle_move_between_points(cx: &mut TestAppContext) {
    let (_, log, cx) = open(cx, 0);

    for key in ["tab", "up", "down", "down"] {
        cx.simulate_keystrokes(key);
        settle(cx);
    }

    assert_eq!(*log.borrow(), [1, 0]);
}

struct Frame {
    handle: OpenHandle,
}

impl Render for Frame {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            div()
                .relative()
                .w(px(300.0))
                .h(px(400.0))
                .overflow_hidden()
                .child(
                    BottomSheet::new("framed", "Address")
                        .contained(true)
                        .handle(&self.handle)
                        .snap_points([Snap::Percent(50.0)])
                        .child(div().child("Home")),
                ),
        )
    }
}

#[gpui::test]
fn a_contained_sheet_takes_its_height_from_its_parent_and_closes_on_the_scrim(
    cx: &mut TestAppContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        // The sheet is measured on its first frame, before it has finished entering.
        cx.set_reduce_motion(true);
    });
    let handle = cx.update(OpenHandle::new);
    let window = cx.add_window({
        let handle = handle.clone();

        move |window, cx| {
            let view = cx.new(|_| Frame { handle });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    // 50% of the 400px frame is 200px, so the handle sits at y = 200 + 13.
    cx.simulate_mouse_down(
        point(px(150.0), px(213.0)),
        MouseButton::Left,
        Modifiers::default(),
    );
    cx.simulate_mouse_up(
        point(px(150.0), px(213.0)),
        MouseButton::Left,
        Modifiers::default(),
    );
    settle(cx);
    assert!(is_open(&handle, cx));

    cx.simulate_click(point(px(150.0), px(50.0)), Modifiers::default());
    settle(cx);
    assert!(!is_open(&handle, cx));
}

struct Behind {
    focus: FocusHandle,
    contained: bool,
    handle: OpenHandle,
    pressed: Rc<Cell<u32>>,
}

impl Render for Behind {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let pressed = self.pressed.clone();

        div()
            .size_full()
            .relative()
            .child(
                Button::new("behind", "Behind")
                    .focus_handle(&self.focus)
                    .on_click(move |_, _, _| pressed.set(pressed.get() + 1)),
            )
            .child(
                BottomSheet::new("sheet", "Address")
                    .contained(self.contained)
                    .handle(&self.handle)
                    .footer(Button::new("inside", "Inside"))
                    .footer(Button::new("inside-two", "Inside two"))
                    .child(div().child("Home")),
            )
    }
}

fn open_over_a_button(
    cx: &mut TestAppContext,
    contained: bool,
) -> (Rc<Cell<u32>>, FocusHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        cx.set_reduce_motion(true);
    });
    let handle = cx.update(OpenHandle::new);
    let pressed = Rc::new(Cell::new(0));
    let behind = cx.update(|cx| cx.focus_handle());
    let window = cx.add_window({
        let (handle, pressed, focus) = (handle.clone(), pressed.clone(), behind.clone());

        move |window, cx| {
            let view = cx.new(|_| Behind {
                focus,
                contained,
                handle,
                pressed,
            });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    (pressed, behind, cx)
}

fn nothing_behind_reacts(contained: bool, cx: &mut TestAppContext) {
    let (pressed, behind, cx) = open_over_a_button(cx, contained);

    for _ in 0..4 {
        cx.simulate_keystrokes("tab");
        settle(cx);
        assert!(
            !cx.update(|window, _| behind.is_focused(window)),
            "Tab reached the page behind the sheet"
        );
    }

    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(pressed.get(), 0, "a click reached the page behind the sheet");
    assert!(!cx.update(|window, _| behind.is_focused(window)));
}

#[gpui::test]
fn a_bottom_sheet_blocks_clicks_and_tab_to_the_page_behind_it(cx: &mut TestAppContext) {
    nothing_behind_reacts(false, cx);
}

#[gpui::test]
fn a_contained_bottom_sheet_blocks_clicks_and_tab_to_its_host(cx: &mut TestAppContext) {
    nothing_behind_reacts(true, cx);
}
