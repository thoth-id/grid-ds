use gpui::{
    Context, Entity, FocusHandle, IntoElement, Render, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Date, Density, InputDate, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    value: Option<Date>,
    changes: Vec<Option<Date>>,
    locked: bool,
    limits: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let mut field = InputDate::new("due")
            .handle(&self.handle)
            .today(day(2026, 12, 18))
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
            field = field.min(day(2026, 12, 10)).max(day(2026, 12, 20));
        }

        div().size_full().child(field)
    }
}

fn day(year: i32, month: u8, day: u8) -> Date {
    Date { year, month, day }
}

fn open<'a>(
    value: Option<Date>,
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

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Option<Date>> {
    view.read_with(cx, |view, _| view.changes.clone())
}

#[gpui::test]
fn the_grid_opens_on_the_value_and_enter_picks_a_day_and_closes(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), false, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "down");
    assert!(is_open(&view, cx));

    press(cx, "right down enter");

    assert_eq!(changes(&view, cx), [Some(day(2026, 12, 26))]);
    assert!(!is_open(&view, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn without_a_value_the_grid_starts_on_today(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "enter");

    assert_eq!(changes(&view, cx), [Some(day(2026, 12, 18))]);
}

#[gpui::test]
fn escape_closes_and_returns_focus_without_changing(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), false, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "space");
    press(cx, "pagedown escape");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn delete_and_backspace_on_the_field_clear_the_date(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), false, false, cx);

    focus_trigger(cx);
    press(cx, "delete");
    assert_eq!(changes(&view, cx), [None]);

    view.update(cx, |view, _| view.value = Some(day(2026, 12, 18)));
    settle(cx);
    press(cx, "backspace");
    assert_eq!(changes(&view, cx), [None, None]);
}

#[gpui::test]
fn days_outside_min_and_max_cannot_be_picked(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), false, true, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "right right right enter");

    assert!(changes(&view, cx).is_empty());
    assert!(is_open(&view, cx));

    press(cx, "left enter");

    assert_eq!(changes(&view, cx), [Some(day(2026, 12, 20))]);
}

#[gpui::test]
fn a_locked_field_neither_opens_nor_clears(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), true, false, cx);

    focus_trigger(cx);
    press(cx, "enter down delete");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}
