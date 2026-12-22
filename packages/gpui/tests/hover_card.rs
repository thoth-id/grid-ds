use gpui::{
    Context, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, HoverCard, OpenHandle, Theme};
use std::time::Duration;

struct View {
    handle: OpenHandle,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().p(px(40.0)).child(
            HoverCard::new("card").trigger(Button::new("trigger", "Marina"))
                .handle(&self.handle)
                .child("Marina Souza"),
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
fn resting_on_the_trigger_opens_it_and_leaving_closes_it_after_a_delay(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx);

    cx.simulate_mouse_move(point(px(60.0), px(58.0)), None, Modifiers::default());
    wait(cx, 600);
    assert!(!is_open(&handle, cx));

    wait(cx, 150);
    assert!(is_open(&handle, cx));

    cx.simulate_mouse_move(point(px(500.0), px(400.0)), None, Modifiers::default());
    wait(cx, 200);
    assert!(is_open(&handle, cx));

    wait(cx, 150);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn focus_opens_it_and_escape_closes_it(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx);

    cx.update(|window, cx| {
        window.activate_window();
        window.focus_next(cx);
        window.draw(cx).clear(cx);
    });
    wait(cx, 750);
    assert!(is_open(&handle, cx));

    cx.simulate_keystrokes("escape");
    cx.run_until_parked();
    assert!(!is_open(&handle, cx));
}

struct Pair {
    first: OpenHandle,
    second: OpenHandle,
}

impl Render for Pair {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .p(px(40.0))
            .flex()
            .gap(px(200.0))
            .child(
                HoverCard::new("first").trigger(Button::new("first-trigger", "Marina"))
                    .handle(&self.first)
                    .child("Marina Souza"),
            )
            .child(
                HoverCard::new("second").trigger(Button::new("second-trigger", "Order"))
                    .handle(&self.second)
                    .child("PED-4821"),
            )
    }
}

#[gpui::test]
fn opening_one_closes_the_other_at_once(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let first = cx.update(OpenHandle::new);
    let second = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let (first, second) = (first.clone(), second.clone());
        move |_, _| Pair { first, second }
    });

    cx.simulate_mouse_move(point(px(60.0), px(58.0)), None, Modifiers::default());
    wait(cx, 750);
    assert!(is_open(&first, cx));

    cx.update(|window, cx| {
        window.activate_window();
        window.focus_next(cx);
        window.focus_next(cx);
        window.draw(cx).clear(cx);
    });
    wait(cx, 750);
    assert!(is_open(&second, cx));
    assert!(!is_open(&first, cx));
}
