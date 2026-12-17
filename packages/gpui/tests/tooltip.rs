use gpui::{
    Context, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, OpenHandle, Theme, Tooltip};
use std::time::Duration;

struct View {
    handle: OpenHandle,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().p(px(40.0)).child(
            Tooltip::new("tip", Button::new("trigger", "Add"), "Add a member").handle(&self.handle),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (OpenHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let handle = handle.clone();
        move |_, _| View { handle }
    });

    (handle, cx)
}

fn wait(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    cx.run_until_parked();
}

fn is_open(handle: &OpenHandle, cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| handle.is_open(cx))
}

#[gpui::test]
fn hovering_shows_it_after_the_delay_and_leaving_hides_it(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx);

    cx.simulate_mouse_move(point(px(60.0), px(58.0)), None, Modifiers::default());
    wait(cx, 200);
    assert!(!is_open(&handle, cx));

    wait(cx, 250);
    assert!(is_open(&handle, cx));

    cx.simulate_mouse_move(point(px(400.0), px(300.0)), None, Modifiers::default());
    wait(cx, 10);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn keyboard_focus_shows_it_and_escape_hides_it(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx);

    cx.update(|window, cx| {
        window.activate_window();
        window.focus_next(cx);
        window.draw(cx).clear(cx);
    });
    wait(cx, 450);
    assert!(is_open(&handle, cx));

    cx.simulate_keystrokes("escape");
    cx.run_until_parked();
    assert!(!is_open(&handle, cx));
}
