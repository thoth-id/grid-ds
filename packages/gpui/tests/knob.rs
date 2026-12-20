use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, Render, ScrollDelta, ScrollEvent, TestAppContext, VisualTestContext, Window,
    div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Knob, Theme};

/// The window centres the knob: its dial spans x 932 to 988 and y 0 to 56.
const DIAL: f32 = 960.0;

struct View {
    changes: Vec<f32>,
    disabled: bool,
    value: f32,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            Knob::new("gain")
                .label("Gain")
                .value(self.value)
                .default_value(40.0)
                .disabled(self.disabled)
                .on_value_change(move |value, _, cx| {
                    view.update(cx, |view, cx| {
                        view.changes.push(value);
                        view.value = value;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, disabled: bool) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View {
        changes: Vec::new(),
        disabled,
        value: 50.0,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, cx)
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
}

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> f32 {
    view.read_with(cx, |view, _| view.value)
}

fn redraw(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn drag(cx: &mut VisualTestContext, from: f32, to: f32, modifiers: Modifiers) {
    let left = Some(MouseButton::Left);

    cx.simulate_mouse_down(point(px(DIAL), px(from)), MouseButton::Left, modifiers);

    for step in 1..=4 {
        let y = from + (to - from) * step as f32 / 4.0;

        cx.simulate_mouse_move(point(px(DIAL), px(y)), left, modifiers);
        redraw(cx);
    }

    cx.simulate_mouse_up(point(px(DIAL), px(to)), MouseButton::Left, modifiers);
    redraw(cx);
}

#[gpui::test]
fn keys_move_the_value_by_steps_and_to_the_ends(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "up");
    assert_eq!(value(&view, cx), 51.0);

    press(cx, "pagedown");
    assert_eq!(value(&view, cx), 41.0);

    press(cx, "home");
    assert_eq!(value(&view, cx), 0.0);

    press(cx, "end");
    assert_eq!(value(&view, cx), 100.0);
}

#[gpui::test]
fn dragging_up_raises_the_value_by_the_distance_over_150px(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    drag(cx, 40.0, 10.0, Modifiers::default());

    assert_eq!(value(&view, cx), 70.0);
}

#[gpui::test]
fn dragging_outside_the_dial_keeps_following_the_pointer(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    drag(cx, 40.0, 200.0, Modifiers::default());

    assert_eq!(value(&view, cx), 0.0);
}

#[gpui::test]
fn shift_makes_the_drag_ten_times_finer(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    drag(cx, 50.0, 20.0, Modifiers::shift());

    let moved = value(&view, cx) - 50.0;

    assert!(
        (1.0..=3.0).contains(&moved),
        "30px with Shift moves about 2 of 100, got {moved}"
    );
}

#[gpui::test]
fn a_double_click_resets_to_the_default_value(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.simulate_event(MouseDownEvent {
        position: point(px(DIAL), px(28.0)),
        modifiers: Modifiers::default(),
        button: MouseButton::Left,
        click_count: 2,
        first_mouse: false,
    });

    assert_eq!(value(&view, cx), 40.0);
}

#[gpui::test]
fn the_wheel_works_only_while_the_knob_has_focus(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let wheel = |cx: &mut VisualTestContext, delta: f32| {
        cx.simulate_event(ScrollEvent {
            position: point(px(DIAL), px(28.0)),
            delta: ScrollDelta::Pixels(point(px(0.0), px(delta))),
            ..Default::default()
        });
    };

    wheel(cx, 10.0);
    assert_eq!(value(&view, cx), 50.0);

    cx.update(|window, cx| window.focus_next(cx));
    wheel(cx, 10.0);
    assert_eq!(value(&view, cx), 55.0);

    wheel(cx, -10.0);
    assert_eq!(value(&view, cx), 50.0);
}

#[gpui::test]
fn disabled_ignores_keys_and_drags_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
    press(cx, "up");
    drag(cx, 40.0, 10.0, Modifiers::default());

    assert!(view.read_with(cx, |view, _| view.changes.is_empty()));
}

#[gpui::test]
fn disabling_during_a_drag_ends_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let left = Some(MouseButton::Left);

    cx.simulate_mouse_down(
        point(px(DIAL), px(40.0)),
        MouseButton::Left,
        Modifiers::default(),
    );

    for y in [35.0, 30.0, 25.0, 20.0] {
        cx.simulate_mouse_move(point(px(DIAL), px(y)), left, Modifiers::default());
        redraw(cx);
    }

    let held = value(&view, cx);

    assert!(held > 50.0, "the drag works while enabled");

    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    redraw(cx);
    view.update(cx, |view, cx| {
        view.disabled = false;
        cx.notify();
    });
    redraw(cx);

    for y in [15.0, 10.0, 5.0] {
        cx.simulate_mouse_move(point(px(DIAL), px(y)), left, Modifiers::default());
        redraw(cx);
    }

    assert_eq!(
        value(&view, cx),
        held,
        "the drag is not back when the knob is enabled again"
    );
}
