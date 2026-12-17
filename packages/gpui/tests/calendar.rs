use gpui::{
    Context, Entity, IntoElement, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use grid_gpui::{Appearance, Calendar, Date, Density, Theme};

struct View {
    value: Option<Date>,
    picked: Vec<Date>,
    min: Option<Date>,
    max: Option<Date>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let mut calendar = Calendar::new("calendar")
            .today(day(2026, 12, 18))
            .value(self.value)
            .on_value_change(move |date, _, cx| {
                let date = *date;

                view.update(cx, |view, cx| {
                    view.value = Some(date);
                    view.picked.push(date);
                    cx.notify();
                });
            });

        if let Some(min) = self.min {
            calendar = calendar.min(min);
        }

        if let Some(max) = self.max {
            calendar = calendar.max(max);
        }

        div().size_full().child(calendar)
    }
}

fn day(year: i32, month: u8, day: u8) -> Date {
    Date { year, month, day }
}

fn open<'a>(
    value: Option<Date>,
    min: Option<Date>,
    max: Option<Date>,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(|_, _| View {
        value,
        picked: Vec::new(),
        min,
        max,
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

fn picked(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Date> {
    view.read_with(cx, |view, _| view.picked.clone())
}

#[gpui::test]
fn arrows_move_the_focused_day_and_enter_picks_it(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), None, None, cx);

    press(cx, "right down enter");

    assert_eq!(picked(&view, cx), [day(2026, 12, 26)]);
}

#[gpui::test]
fn page_keys_change_the_month_and_home_end_the_week(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2026, 12, 18)), None, None, cx);

    press(cx, "pagedown enter");
    assert_eq!(picked(&view, cx), [day(2027, 1, 18)]);

    press(cx, "pageup pageup enter");
    assert_eq!(picked(&view, cx).last(), Some(&day(2026, 11, 18)));

    press(cx, "home enter");
    assert_eq!(picked(&view, cx).last(), Some(&day(2026, 11, 15)));

    press(cx, "end enter");
    assert_eq!(picked(&view, cx).last(), Some(&day(2026, 11, 21)));
}

#[gpui::test]
fn the_end_of_a_short_month_is_kept_when_changing_month(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(day(2027, 1, 31)), None, None, cx);

    press(cx, "pagedown enter");

    assert_eq!(picked(&view, cx), [day(2027, 2, 28)]);
}

#[gpui::test]
fn days_outside_min_and_max_cannot_be_picked(cx: &mut TestAppContext) {
    let (view, cx) = open(
        Some(day(2026, 12, 18)),
        Some(day(2026, 12, 10)),
        Some(day(2026, 12, 20)),
        cx,
    );

    press(cx, "right right right enter");
    assert!(picked(&view, cx).is_empty());

    press(cx, "left left left left enter");
    assert_eq!(picked(&view, cx), [day(2026, 12, 17)]);
}

#[gpui::test]
fn the_calendar_starts_on_today_without_a_value(cx: &mut TestAppContext) {
    let (view, cx) = open(None, None, None, cx);

    press(cx, "enter");

    assert_eq!(picked(&view, cx), [day(2026, 12, 18)]);
}
