use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px, relative,
};
use grid_gpui::{Appearance, Carousel, Density, Theme};
use std::cell::Cell;
use std::rc::Rc;
use std::time::Duration;

struct View {
    clicked: Rc<Cell<usize>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let mut carousel = Carousel::new("plans")
            .label("Plans")
            .slide_width(relative(0.5));

        for index in 0..4 {
            let clicked = self.clicked.clone();

            carousel = carousel.child(
                div()
                    .id(index)
                    .h(px(80.0))
                    .on_click(move |_, _, _| clicked.set(index)),
            );
        }

        div().w(px(400.0)).child(carousel)
    }
}

fn open(
    cx: &mut TestAppContext,
    reduced_motion: bool,
) -> (Rc<Cell<usize>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        cx.set_reduce_motion(reduced_motion);
    });

    let clicked = Rc::new(Cell::new(99));
    let shared = clicked.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View { clicked: shared });

    settle(cx);

    (clicked, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}

/// A frame the platform would ask for while a glide runs.
fn frame(cx: &mut VisualTestContext) {
    cx.update(|window, _| window.refresh());
    settle(cx);
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
    settle(cx);
}

fn slide_under_the_pointer(clicked: &Rc<Cell<usize>>, cx: &mut VisualTestContext) -> usize {
    clicked.set(99);
    cx.simulate_click(point(px(20.0), px(40.0)), Modifiers::default());

    clicked.get()
}

const NEXT: (f32, f32) = (390.0, 105.0);
const PREVIOUS: (f32, f32) = (362.0, 105.0);

fn click(cx: &mut VisualTestContext, at: (f32, f32)) {
    cx.simulate_click(point(px(at.0), px(at.1)), Modifiers::default());
    settle(cx);
}

#[gpui::test]
fn the_arrow_keys_move_one_slide_and_stop_at_the_ends(cx: &mut TestAppContext) {
    let (clicked, cx) = open(cx, true);

    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        0,
        "a click on the track focuses it"
    );

    press(cx, "right");
    assert_eq!(slide_under_the_pointer(&clicked, cx), 1);

    press(cx, "right");
    press(cx, "right");
    press(cx, "right");
    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        2,
        "the last two slides fill the track"
    );

    press(cx, "left");
    press(cx, "left");
    press(cx, "left");
    assert_eq!(slide_under_the_pointer(&clicked, cx), 0);
}

#[gpui::test]
fn the_buttons_move_the_track(cx: &mut TestAppContext) {
    let (clicked, cx) = open(cx, true);

    click(cx, NEXT);
    assert_eq!(slide_under_the_pointer(&clicked, cx), 1);

    click(cx, PREVIOUS);
    assert_eq!(slide_under_the_pointer(&clicked, cx), 0);
}

#[gpui::test]
fn a_step_glides_to_the_next_slide_unless_motion_is_reduced(cx: &mut TestAppContext) {
    let (clicked, cx) = open(cx, false);

    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        0,
        "a click on the track focuses it"
    );
    press(cx, "right");
    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        0,
        "it has not jumped"
    );

    std::thread::sleep(Duration::from_millis(100));
    frame(cx);
    assert_eq!(slide_under_the_pointer(&clicked, cx), 0, "it is on the way");

    std::thread::sleep(Duration::from_millis(300));
    frame(cx);
    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        1,
        "it ends on the next slide"
    );

    press(cx, "right");
    press(cx, "right");
    std::thread::sleep(Duration::from_millis(350));
    frame(cx);
    assert_eq!(
        slide_under_the_pointer(&clicked, cx),
        2,
        "steps during a glide add up"
    );
}
