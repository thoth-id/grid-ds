use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, Render, TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Fader, Theme};

/// The window centres the fader: its track spans x 967 to 991 and y 7 to 207.
const TRACK_X: f32 = 979.0;
const TRACK_TOP: f32 = 7.0;

struct View {
    changes: Vec<f32>,
    disabled: bool,
    value: f32,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            Fader::new("volume")
                .label("Volume")
                .value(self.value)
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
        value: -6.0,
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

    cx.simulate_mouse_down(point(px(TRACK_X), px(from)), MouseButton::Left, modifiers);

    for step in 1..=4 {
        let y = from + (to - from) * step as f32 / 4.0;

        cx.simulate_mouse_move(point(px(TRACK_X), px(y)), left, modifiers);
        redraw(cx);
    }

    cx.simulate_mouse_up(point(px(TRACK_X), px(to)), MouseButton::Left, modifiers);
    redraw(cx);
}

#[gpui::test]
fn keys_move_by_half_a_decibel_and_to_the_ends(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "up");
    assert_eq!(value(&view, cx), -5.5);

    press(cx, "pagedown");
    assert_eq!(value(&view, cx), -10.5);

    press(cx, "home");
    assert_eq!(value(&view, cx), -60.0);

    press(cx, "end");
    assert_eq!(value(&view, cx), 6.0);
}

#[gpui::test]
fn a_click_on_the_track_jumps_along_the_scale(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.simulate_click(
        point(px(TRACK_X), px(TRACK_TOP + 100.0)),
        Modifiers::default(),
    );

    assert_eq!(
        value(&view, cx),
        -12.0,
        "half way is the middle stop of the scale"
    );
}

#[gpui::test]
fn dragging_the_cap_moves_the_value_by_the_distance_even_outside_the_track(
    cx: &mut TestAppContext,
) {
    let (view, cx) = open(cx, false);
    let cap = TRACK_TOP + 200.0 / 3.0;

    drag(cx, cap, 1000.0, Modifiers::default());

    assert_eq!(value(&view, cx), -60.0);
}

#[gpui::test]
fn a_double_click_resets_to_zero_db(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.simulate_event(MouseDownEvent {
        position: point(px(TRACK_X), px(TRACK_TOP + 100.0)),
        modifiers: Modifiers::default(),
        button: MouseButton::Left,
        click_count: 2,
        first_mouse: false,
    });

    assert_eq!(value(&view, cx), 0.0);
}

#[gpui::test]
fn disabled_ignores_keys_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
    press(cx, "up");
    cx.simulate_click(
        point(px(TRACK_X), px(TRACK_TOP + 100.0)),
        Modifiers::default(),
    );

    assert!(view.read_with(cx, |view, _| view.changes.is_empty()));
}

#[gpui::test]
fn disabling_during_a_drag_ends_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let left = Some(MouseButton::Left);
    let cap = TRACK_TOP + 200.0 / 3.0;

    cx.simulate_mouse_down(
        point(px(TRACK_X), px(cap)),
        MouseButton::Left,
        Modifiers::default(),
    );

    for y in [cap - 5.0, cap - 10.0, cap - 15.0] {
        cx.simulate_mouse_move(point(px(TRACK_X), px(y)), left, Modifiers::default());
        redraw(cx);
    }

    let held = value(&view, cx);

    assert!(held > -6.0, "the drag works while enabled");

    for disabled in [true, false] {
        view.update(cx, |view, cx| {
            view.disabled = disabled;
            cx.notify();
        });
        redraw(cx);
    }

    for y in [cap - 25.0, cap - 35.0, cap - 45.0] {
        cx.simulate_mouse_move(point(px(TRACK_X), px(y)), left, Modifiers::default());
        redraw(cx);
    }

    assert_eq!(
        value(&view, cx),
        held,
        "the drag is not back when the fader is enabled again"
    );
}
