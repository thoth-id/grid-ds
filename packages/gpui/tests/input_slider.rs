use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputSlider, Theme};

struct Form {
    changes: Vec<f32>,
    disabled: bool,
    locked: bool,
    value: f32,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = cx.entity();

        div().w(px(214.0)).child(
            InputSlider::new("volume")
                .label("Volume")
                .step(5.0)
                .value(self.value)
                .disabled(self.disabled)
                .locked(self.locked)
                .on_value_change(move |value, _, cx| {
                    form.update(cx, |form, cx| {
                        form.changes.push(value);
                        form.value = value;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, disabled: bool) -> (gpui::Entity<Form>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (form, cx) = cx.add_window_view(|_, _| Form {
        changes: Vec::new(),
        disabled,
        locked: false,
        value: 50.0,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (form, cx)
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

fn value(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) -> f32 {
    form.read_with(cx, |form, _| form.value)
}

#[gpui::test]
fn a_click_on_the_track_moves_the_value_to_the_nearest_step(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false);

    cx.simulate_click(point(px(150.0), px(32.0)), Modifiers::default());

    assert_eq!(value(&form, cx), 70.0);
}

#[gpui::test]
fn tab_focuses_the_slider_and_keys_move_the_value(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&form, cx), 55.0);

    press(cx, "left");
    press(cx, "left");
    assert_eq!(value(&form, cx), 45.0);

    press(cx, "pageup");
    assert_eq!(value(&form, cx), 95.0);

    press(cx, "home");
    assert_eq!(value(&form, cx), 0.0);

    press(cx, "end");
    assert_eq!(value(&form, cx), 100.0);
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true);

    cx.simulate_click(point(px(150.0), px(32.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });

    assert_eq!(value(&form, cx), 50.0);
}

fn lock(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) {
    form.update(cx, |form, cx| {
        form.locked = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn locked_keeps_the_value_and_focus_but_reports_no_change(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false);

    lock(&form, cx);
    cx.simulate_click(point(px(150.0), px(32.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(
            window.focused(cx).is_some(),
            "a locked slider is still a tab stop"
        );
    });
    press(cx, "right");
    press(cx, "end");

    assert_eq!(value(&form, cx), 50.0);
}
