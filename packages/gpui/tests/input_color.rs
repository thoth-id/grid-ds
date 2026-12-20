use gpui::{
    Context, Entity, IntoElement, Render, SharedString, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Density, InputColor, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    value: SharedString,
    changes: Vec<String>,
    locked: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            InputColor::new("colour")
                .handle(&self.handle)
                .value(self.value.clone())
                .locked(self.locked)
                .on_value_change(move |value, _, cx| {
                    let value = value.clone();

                    view.update(cx, |view, cx| {
                        view.changes.push(value.to_string());
                        view.value = value;
                        cx.notify();
                    });
                }),
        )
    }
}

fn open<'a>(
    value: &'static str,
    locked: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        // The area is measured on its first frame, before the panel has finished entering.
        cx.set_reduce_motion(true);
    });
    let handle = cx.update(OpenHandle::new);
    let (view, cx) = cx.add_window_view(|_, _| View {
        handle,
        value: value.into(),
        changes: Vec::new(),
        locked,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);

    (view, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn press(cx: &mut VisualTestContext, keys: &str) {
    cx.simulate_keystrokes(keys);
    settle(cx);
}

fn tab(cx: &mut VisualTestContext, times: usize) {
    for _ in 0..times {
        cx.update(|window, cx| window.focus_next(cx));
    }

    settle(cx);
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| view.changes.clone())
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

#[gpui::test]
fn the_arrows_move_the_area_thumb_and_report_the_hex(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    assert!(is_open(&view, cx));

    press(cx, "left");
    assert_eq!(changes(&view, cx), ["#ff0303"]);

    press(cx, "down");
    assert_eq!(
        changes(&view, cx).last().map(String::as_str),
        Some("#fc0303")
    );
}

#[gpui::test]
fn shift_makes_a_bigger_step(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    press(cx, "left");
    press(cx, "shift-left");

    let green = |hex: &str| u8::from_str_radix(&hex[3..5], 16).unwrap_or(0);
    let all = changes(&view, cx);

    assert!(green(&all[1]) > green(&all[0]) + 10, "{all:?}");
}

#[gpui::test]
fn tab_moves_to_the_hue_bar_whose_arrows_turn_the_hue(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    tab(cx, 1);
    press(cx, "right");

    assert_eq!(changes(&view, cx), ["#ff0400"]);

    press(cx, "left left");
    assert_eq!(
        changes(&view, cx).last().map(String::as_str),
        Some("#ff0004")
    );
}

#[gpui::test]
fn a_preset_is_picked_with_enter(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    tab(cx, 2);
    press(cx, "enter");

    assert_eq!(changes(&view, cx), ["#111111"]);
}

#[gpui::test]
fn the_hex_input_takes_values_with_or_without_a_hash(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    tab(cx, 10);
    press(cx, "cmd-a");
    cx.simulate_input("00ff00");
    settle(cx);

    assert_eq!(
        changes(&view, cx).last().map(String::as_str),
        Some("#00ff00")
    );

    press(cx, "cmd-a");
    cx.simulate_input("#0f0");
    settle(cx);

    assert_eq!(
        changes(&view, cx).last().map(String::as_str),
        Some("#00ff00")
    );
}

#[gpui::test]
fn text_that_is_not_a_colour_changes_nothing(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    tab(cx, 10);
    press(cx, "cmd-a");
    cx.simulate_input("12");
    settle(cx);

    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn escape_closes_and_a_locked_field_stays_shut(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    press(cx, "escape");
    assert!(!is_open(&view, cx));

    let (view, cx) = open("#ff0000", true, cx);

    press(cx, "enter down");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn dragging_in_the_area_answers_once_per_move_with_the_area_bounds(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);
    let at = |x: f32, y: f32| gpui::point(gpui::px(x), gpui::px(y));
    let modifiers = gpui::Modifiers::default();

    press(cx, "enter");
    cx.simulate_mouse_down(at(100.0, 60.0), gpui::MouseButton::Left, modifiers);
    settle(cx);

    let before = changes(&view, cx).len();

    cx.simulate_mouse_move(at(100.0, 150.0), Some(gpui::MouseButton::Left), modifiers);
    settle(cx);

    let all = changes(&view, cx);

    assert_eq!(all.len(), before + 1, "{all:?}");
    assert_eq!(all.last().map(String::as_str), Some("#643e3e"));
}

#[gpui::test]
fn tab_in_the_last_stop_closes_the_panel_and_returns_to_the_field(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    tab(cx, 9);
    press(cx, "tab");
    assert!(is_open(&view, cx), "the hex input is still ahead");

    tab(cx, 1);
    press(cx, "tab");
    assert!(!is_open(&view, cx));

    press(cx, "enter");
    assert!(is_open(&view, cx), "the field has the focus again");
}

#[gpui::test]
fn shift_tab_from_the_area_closes_the_panel_and_returns_to_the_field(cx: &mut TestAppContext) {
    let (view, cx) = open("#ff0000", false, cx);

    press(cx, "enter");
    press(cx, "shift-tab");
    assert!(!is_open(&view, cx));

    press(cx, "enter");
    assert!(is_open(&view, cx), "the field has the focus again");
}
