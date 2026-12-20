use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, HoldButton, HoldHow, Theme};
use std::time::Duration;

struct View {
    disabled: bool,
    shown: bool,
    elsewhere: gpui::FocusHandle,
    events: Vec<String>,
    pressed: bool,
    release_delay: f64,
    threshold: f64,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div()
            .size_full()
            .child(div().size(px(10.0)).track_focus(&self.elsewhere))
            .children(self.shown.then(|| {
                HoldButton::new("talk", "Talk")
                    .disabled(self.disabled)
                    .pressed(self.pressed)
                    .hold_threshold(self.threshold)
                    .release_delay(self.release_delay)
                    .on_pressed_change(move |pressed, how, _, cx| {
                        view.update(cx, |view, cx| {
                            let how = match how {
                                HoldHow::Press => "press",
                                HoldHow::Latch => "latch",
                                HoldHow::Hold => "hold",
                                HoldHow::Cancel => "cancel",
                            };

                            view.events.push(format!("{pressed} {how}"));
                            view.pressed = pressed;
                            cx.notify();
                        })
                    })
            }))
    }
}

fn open(
    cx: &mut TestAppContext,
    threshold: f64,
    release_delay: f64,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, cx| View {
        elsewhere: cx.focus_handle(),
        disabled: false,
        shown: true,
        events: Vec::new(),
        pressed: false,
        release_delay,
        threshold,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, cx)
}

fn events(view: &gpui::Entity<View>, cx: &VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| view.events.clone())
}

fn down(cx: &mut VisualTestContext) {
    cx.simulate_event(MouseDownEvent {
        button: MouseButton::Left,
        position: point(px(20.0), px(14.0)),
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
}

fn up(cx: &mut VisualTestContext, outside: bool) {
    cx.simulate_event(MouseUpEvent {
        button: MouseButton::Left,
        position: if outside {
            point(px(300.0), px(200.0))
        } else {
            point(px(20.0), px(14.0))
        },
        modifiers: Modifiers::default(),
        click_count: 1,
    });
}

fn key(cx: &mut VisualTestContext, name: &'static str, is_down: bool) {
    if is_down {
        cx.simulate_event(KeyDownEvent {
            keystroke: Keystroke::parse(name).unwrap(),
            is_held: false,
            prefer_character_input: false,
        });
    } else {
        cx.simulate_event(KeyUpEvent {
            keystroke: Keystroke::parse(name).unwrap(),
        });
    }
}

#[gpui::test]
fn a_tap_turns_on_at_once_and_latches(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    down(cx);
    up(cx, false);

    assert_eq!(events(&view, cx), ["true press", "true latch"]);
}

#[gpui::test]
fn pressing_a_latched_button_turns_it_off_on_release(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    down(cx);
    up(cx, false);
    down(cx);
    up(cx, false);

    assert_eq!(
        events(&view, cx),
        ["true press", "true latch", "false latch"]
    );
}

#[gpui::test]
fn a_long_hold_turns_off_on_release_even_outside_the_button(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 0.0, 0.0);

    down(cx);
    up(cx, true);

    assert_eq!(events(&view, cx), ["true press", "false hold"]);
}

#[gpui::test]
fn the_release_delay_keeps_it_on_a_while_longer(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 0.0, 400.0);

    down(cx);
    up(cx, false);

    assert_eq!(events(&view, cx), ["true press"]);

    cx.executor().advance_clock(Duration::from_millis(500));
    cx.run_until_parked();

    assert_eq!(events(&view, cx), ["true press", "false hold"]);
}

#[gpui::test]
fn space_and_enter_follow_the_same_rules_and_repeats_are_ignored(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    cx.update(|window, cx| window.focus_next(cx));
    key(cx, "space", true);
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse("space").unwrap(),
        is_held: true,
        prefer_character_input: false,
    });
    key(cx, "space", false);
    key(cx, "enter", true);
    key(cx, "enter", false);

    assert_eq!(
        events(&view, cx),
        ["true press", "true latch", "false latch"]
    );
}

#[gpui::test]
fn losing_focus_cancels_a_press_but_not_a_latch(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    cx.update(|window, cx| {
        window.activate_window();
        window.draw(cx).clear(cx);
    });
    cx.run_until_parked();
    cx.update(|window, cx| window.focus_next(cx));
    key(cx, "space", true);
    let elsewhere = view.read_with(cx, |view, _| view.elsewhere.clone());

    cx.update(|window, cx| {
        window.focus(&elsewhere, cx);
        window.draw(cx).clear(cx);
    });

    assert_eq!(events(&view, cx), ["true press", "false cancel"]);
}

fn change(view: &gpui::Entity<View>, cx: &mut VisualTestContext, update: impl FnOnce(&mut View)) {
    view.update(cx, |view, cx| {
        update(view);
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.run_until_parked();
}

#[gpui::test]
fn an_inactive_window_cancels_a_press(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    cx.update(|window, cx| {
        window.activate_window();
        window.draw(cx).clear(cx);
    });
    down(cx);
    cx.deactivate_window();
    cx.update(|window, cx| window.draw(cx).clear(cx));

    assert_eq!(events(&view, cx), ["true press", "false cancel"]);
}

#[gpui::test]
fn removing_the_button_cancels_a_press_or_a_waiting_release(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    down(cx);
    change(&view, cx, |view| view.shown = false);

    assert_eq!(events(&view, cx), ["true press", "false cancel"]);

    let (view, cx) = open(cx, 0.0, 400.0);

    down(cx);
    up(cx, false);
    change(&view, cx, |view| view.shown = false);

    assert_eq!(events(&view, cx), ["true press", "false hold"]);

    cx.executor().advance_clock(Duration::from_millis(500));
    cx.run_until_parked();

    assert_eq!(events(&view, cx), ["true press", "false hold"]);
}

#[gpui::test]
fn disabling_the_button_cancels_a_press(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    down(cx);
    change(&view, cx, |view| view.disabled = true);

    assert_eq!(events(&view, cx), ["true press", "false cancel"]);
}

#[gpui::test]
fn a_latched_button_stays_on_when_the_press_is_lost(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    down(cx);
    up(cx, false);
    down(cx);
    change(&view, cx, |view| view.disabled = true);
    change(&view, cx, |view| view.shown = false);

    assert_eq!(events(&view, cx), ["true press", "true latch"]);
}

#[gpui::test]
fn a_key_tap_and_a_mouse_tap_each_report_once(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 60_000.0, 0.0);

    cx.update(|window, cx| window.focus_next(cx));
    key(cx, "enter", true);
    key(cx, "enter", false);
    down(cx);
    up(cx, false);

    assert_eq!(
        events(&view, cx),
        ["true press", "true latch", "false latch"]
    );
}
