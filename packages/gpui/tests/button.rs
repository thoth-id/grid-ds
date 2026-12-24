use gpui::{
    Context, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, Theme};

struct Counter {
    clicks: usize,
    disabled: bool,
    loading: bool,
}

impl Render for Counter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Button::new("save", "Save")
                .block(true)
                .disabled(self.disabled)
                .loading(self.loading)
                .on_click(cx.listener(|counter, _, _, _| counter.clicks += 1)),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    disabled: bool,
    loading: bool,
) -> (gpui::Entity<Counter>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| Counter {
        clicks: 0,
        disabled,
        loading,
    })
}

fn click(cx: &mut VisualTestContext) {
    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
}

#[gpui::test]
fn click_runs_the_handler(cx: &mut TestAppContext) {
    let (counter, cx) = open(cx, false, false);

    click(cx);

    assert_eq!(counter.read_with(cx, |counter, _| counter.clicks), 1);
}

#[gpui::test]
fn disabled_and_loading_block_clicks(cx: &mut TestAppContext) {
    for (disabled, loading) in [(true, false), (false, true)] {
        let (counter, cx) = open(cx, disabled, loading);

        click(cx);

        assert_eq!(counter.read_with(cx, |counter, _| counter.clicks), 0);
    }
}

#[gpui::test]
fn tab_reaches_the_button_and_enter_runs_it(cx: &mut TestAppContext) {
    let (counter, cx) = open(cx, false, false);

    cx.update(|window, cx| window.focus_next(cx));
    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
    });

    assert_eq!(counter.read_with(cx, |counter, _| counter.clicks), 1);
}

#[gpui::test]
fn disabled_button_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (_, cx) = open(cx, true, false);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
}

#[gpui::test]
fn a_button_keeps_the_focus_when_it_starts_loading(cx: &mut TestAppContext) {
    let (counter, cx) = open(cx, false, false);

    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));

    let before = cx.update(|window, cx| window.focused(cx));

    assert!(before.is_some());
    counter.update(cx, |counter, cx| {
        counter.loading = true;
        cx.notify();
    });
    cx.run_until_parked();
    cx.simulate_keystrokes("enter");

    assert_eq!(cx.update(|window, cx| window.focused(cx)), before);
    assert_eq!(counter.read_with(cx, |counter, _| counter.clicks), 0);

    // It is still a stop for Tab.
    cx.update(|window, cx| window.blur(cx));
    cx.update(|window, cx| window.focus_next(cx));

    assert_eq!(cx.update(|window, cx| window.focused(cx)), before);
}
