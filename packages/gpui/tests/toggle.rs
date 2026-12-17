use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, Toggle};

struct View {
    changes: Vec<bool>,
    disabled: bool,
    pressed: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            Toggle::new("archived", "Show archived")
                .pressed(self.pressed)
                .disabled(self.disabled)
                .on_pressed_change(move |pressed, _, cx| {
                    view.update(cx, |view, cx| {
                        view.changes.push(pressed);
                        view.pressed = pressed;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    pressed: bool,
    disabled: bool,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| View {
        changes: Vec::new(),
        disabled,
        pressed,
    })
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

fn changes(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<bool> {
    view.read_with(cx, |view, _| view.changes.clone())
}

#[gpui::test]
fn clicks_press_and_release(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false, false);

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());

    assert_eq!(changes(&view, cx), vec![true, false]);
}

#[gpui::test]
fn tab_reaches_it_and_enter_toggles(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    assert_eq!(changes(&view, cx), vec![false]);
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false, true);

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });

    assert_eq!(changes(&view, cx), Vec::<bool>::new());
}
