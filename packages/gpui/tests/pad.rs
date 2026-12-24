use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, Group, GroupLayout, Pad, Theme};

#[derive(Default)]
struct View {
    events: Vec<String>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let pads = ["a", "b", "c", "d"].map(|name| {
            let (trigger, select) = (cx.entity(), cx.entity());

            Pad::new(name, name)
                .disabled(name == "b")
                .on_trigger(move |_, cx| {
                    trigger.update(cx, |view, _| view.events.push(format!("trigger {name}")))
                })
                .on_select(move |_, cx| {
                    select.update(cx, |view, _| view.events.push(format!("select {name}")))
                })
        });

        div()
            .size_full()
            .child(
                Group::new("grid")
                    .label("Grid")
                    .layout(GroupLayout::Grid)
                    .min_width(px(150.0))
                    .pads(pads),
            )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View::default());
    cx.update(|window, cx| window.draw(cx).clear(cx));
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

fn click(cx: &mut VisualTestContext, button: MouseButton, modifiers: Modifiers) {
    let position = point(px(40.0), px(40.0));

    cx.simulate_event(MouseDownEvent {
        button,
        position,
        modifiers,
        click_count: 1,
        first_mouse: false,
    });
    cx.simulate_event(MouseUpEvent {
        button,
        position,
        modifiers,
        click_count: 1,
    });
}

#[gpui::test]
fn click_triggers_and_shift_click_or_right_click_selects(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click(cx, MouseButton::Left, Modifiers::default());
    click(cx, MouseButton::Left, Modifiers::shift());
    click(cx, MouseButton::Right, Modifiers::default());

    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["trigger a", "select a", "select a"]
    );
}

#[gpui::test]
fn enter_triggers_and_shift_enter_selects(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    press(cx, "shift-enter");

    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["trigger a", "select a"]
    );
}

#[gpui::test]
fn arrows_skip_disabled_pads_and_the_grid_is_one_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "enter");
    press(cx, "end");
    press(cx, "enter");
    press(cx, "right");
    press(cx, "enter");
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["trigger c", "trigger d", "trigger a", "trigger a"]
    );
}
