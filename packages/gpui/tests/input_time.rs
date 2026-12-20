use gpui::{
    Context, Entity, FocusHandle, IntoElement, Render, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Density, InputTime, OpenHandle, Theme, Time};

struct View {
    handle: OpenHandle,
    value: Option<Time>,
    changes: Vec<Option<Time>>,
    locked: bool,
    limits: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let mut field = InputTime::new("start")
            .handle(&self.handle)
            .value(self.value)
            .locked(self.locked)
            .on_value_change(move |value, _, cx| {
                let value = *value;

                view.update(cx, |view, cx| {
                    view.value = value;
                    view.changes.push(value);
                    cx.notify();
                });
            });

        if self.limits {
            field = field.min(time(8, 0)).max(time(18, 0));
        }

        div().size_full().child(field)
    }
}

fn time(hour: u8, minute: u8) -> Time {
    Time { hour, minute }
}

fn open<'a>(
    value: Option<Time>,
    locked: bool,
    limits: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);

    cx.add_window_view(|_, _| View {
        handle,
        value,
        changes: Vec::new(),
        locked,
        limits,
    })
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

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

fn focus_trigger(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));

    focused(cx)
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Option<Time>> {
    view.read_with(cx, |view, _| view.changes.clone())
}

#[gpui::test]
fn picking_an_hour_keeps_it_open_and_picking_minutes_closes(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(time(14, 30)), false, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter");
    press(cx, "down enter");

    assert_eq!(changes(&view, cx), [Some(time(15, 30))]);
    assert!(is_open(&view, cx));

    press(cx, "tab down enter");

    assert_eq!(changes(&view, cx).last(), Some(&Some(time(15, 45))));
    assert!(!is_open(&view, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn without_a_value_the_first_minute_pick_takes_the_first_hour(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "tab down enter");

    assert_eq!(changes(&view, cx), [Some(time(0, 15))]);
}

#[gpui::test]
fn min_and_max_turn_hours_and_minutes_off(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, true, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "enter");

    assert_eq!(changes(&view, cx), [Some(time(8, 0))]);

    press(cx, "up up");
    press(cx, "enter");
    assert_eq!(changes(&view, cx), [Some(time(8, 0)), Some(time(8, 0))]);

    press(
        cx,
        "down down down down down down down down down down down enter",
    );
    assert_eq!(changes(&view, cx).last(), Some(&Some(time(18, 0))));

    press(cx, "down enter");
    assert_eq!(changes(&view, cx).last(), Some(&Some(time(18, 0))));
}

#[gpui::test]
fn the_minute_is_kept_when_it_is_still_allowed_and_moved_when_not(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(time(17, 45)), false, true, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "down enter");

    assert_eq!(changes(&view, cx), [Some(time(18, 0))]);
}

#[gpui::test]
fn shift_tab_goes_back_a_column_and_tab_from_the_last_closes(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(time(14, 30)), false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "tab shift-tab down enter");

    assert_eq!(changes(&view, cx), [Some(time(15, 30))]);

    press(cx, "tab tab");

    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn escape_closes_delete_clears_and_a_locked_field_stays_shut(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(time(14, 30)), false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "escape");
    assert!(!is_open(&view, cx));

    press(cx, "delete");
    assert_eq!(changes(&view, cx), [None]);

    let (view, cx) = open(Some(time(14, 30)), true, false, cx);

    focus_trigger(cx);
    press(cx, "enter down delete");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}
