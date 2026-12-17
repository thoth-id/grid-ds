use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, SegmentedControl, SegmentedControlItem, Theme};

struct View {
    after: FocusHandle,
    before: FocusHandle,
    value: SharedString,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div()
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                SegmentedControl::new("period")
                    .label("Period")
                    .items([
                        SegmentedControlItem::new("day", "Day"),
                        SegmentedControlItem::new("week", "Week"),
                        SegmentedControlItem::new("month", "Month").disabled(true),
                        SegmentedControlItem::new("year", "Year"),
                    ])
                    .value(self.value.clone())
                    .on_value_change(move |value, _, cx| {
                        view.update(cx, |view, cx| {
                            view.value = value.clone();
                            cx.notify();
                        })
                    }),
            )
            .child(div().id("after").size(px(10.0)).track_focus(&self.after))
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|window, cx| {
        let before = cx.focus_handle().tab_stop(true);
        before.focus(window, cx);

        View {
            after: cx.focus_handle().tab_stop(true),
            before,
            value: "week".into(),
        }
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

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.value.to_string())
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn a_click_chooses_the_segment(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.simulate_click(point(px(20.0), px(28.0)), Modifiers::default());

    assert_eq!(value(&view, cx), "day");
}

#[gpui::test]
fn arrows_choose_skip_disabled_and_wrap_and_home_end_jump(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&view, cx), "year", "skips the disabled segment");

    settle(cx);
    press(cx, "right");
    assert_eq!(value(&view, cx), "day", "wraps at the end");

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&view, cx), "year");

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&view, cx), "day");
}

#[gpui::test]
fn the_row_is_one_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let after = view.read_with(cx, |view, _| view.after.clone());

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "left");
    assert_eq!(value(&view, cx), "day", "entered on the chosen segment");

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
}
