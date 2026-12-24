use gpui::{
    Context, Entity, FocusHandle, IntoElement, Render, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use gpui_base::Root;
use grid_gpui::{Appearance, Date, DateRange, Density, InputDateRange, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    value: Option<DateRange>,
    changes: Vec<Option<DateRange>>,
    locked: bool,
    limits: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let mut field = InputDateRange::new("period")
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

fn range(start: Date, end: Date) -> DateRange {
    DateRange { start, end }
}

fn open<'a>(
    value: Option<DateRange>,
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

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Option<DateRange>> {
    view.read_with(cx, |view, _| view.changes.clone())
}

#[gpui::test]
fn two_picks_make_a_range_and_close(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter");
    press(cx, "enter");
    assert!(is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());

    press(cx, "right right enter");

    assert_eq!(
        changes(&view, cx),
        [Some(range(day(2026, 12, 18), day(2026, 12, 20)))]
    );
    assert!(!is_open(&view, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn picking_the_later_day_first_gives_the_same_range(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "enter left left left enter");

    assert_eq!(
        changes(&view, cx),
        [Some(range(day(2026, 12, 15), day(2026, 12, 18)))]
    );
}

#[gpui::test]
fn the_grid_opens_on_the_start_of_the_value(cx: &mut TestAppContext) {
    let (view, cx) = open(
        Some(range(day(2026, 12, 2), day(2026, 12, 9))),
        false,
        false,
        cx,
    );

    focus_trigger(cx);
    press(cx, "down");
    press(cx, "enter pagedown enter");

    assert_eq!(
        changes(&view, cx),
        [Some(range(day(2026, 12, 2), day(2027, 1, 2)))]
    );
}

#[gpui::test]
fn escape_cancels_a_pick_in_progress(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, false, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "enter escape");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());

    press(cx, "enter");
    press(cx, "enter enter");

    assert_eq!(
        changes(&view, cx),
        [Some(range(day(2026, 12, 18), day(2026, 12, 18)))]
    );
}

#[gpui::test]
fn days_outside_min_and_max_cannot_be_picked(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, true, cx);

    focus_trigger(cx);
    press(cx, "enter");
    press(cx, "right right right enter");
    press(cx, "enter");

    assert!(changes(&view, cx).is_empty());

    press(cx, "left enter");
    press(cx, "enter");

    assert_eq!(
        changes(&view, cx),
        [Some(range(day(2026, 12, 20), day(2026, 12, 20)))]
    );
}

#[gpui::test]
fn delete_clears_and_a_locked_field_does_not_open(cx: &mut TestAppContext) {
    let (view, cx) = open(
        Some(range(day(2026, 12, 2), day(2026, 12, 9))),
        false,
        false,
        cx,
    );

    focus_trigger(cx);
    press(cx, "delete");
    assert_eq!(changes(&view, cx), [None]);

    let (view, cx) = open(
        Some(range(day(2026, 12, 2), day(2026, 12, 9))),
        true,
        false,
        cx,
    );

    focus_trigger(cx);
    press(cx, "enter down delete");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}

fn press_and_release(cx: &mut VisualTestContext, key: &'static str) {
    let keystroke = gpui::Keystroke::parse(key).expect("a key");

    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: keystroke.clone(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent { keystroke });
    settle(cx);
}

#[gpui::test]
fn tab_goes_from_the_days_to_the_presets_and_enter_picks_one(cx: &mut TestAppContext) {
    // The root of the window moves the focus on Tab.
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let view = cx.update(|cx| {
        cx.new(|_| View {
            handle,
            value: None,
            changes: Vec::new(),
            locked: false,
            limits: false,
        })
    });
    let window = cx.add_window(|window, cx| Root::new(view.clone(), window, cx));
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, _| window.activate_window());
    focus_trigger(cx);
    press(cx, "enter");

    let days = focused(cx);

    press(cx, "tab");
    assert!(is_open(&view, cx));
    assert_ne!(focused(cx), days);

    press(cx, "shift-tab");
    assert_eq!(focused(cx), days);

    press(cx, "tab");
    press_and_release(cx, "backspace");
    assert!(view.read_with(cx, |view, _| view.changes.is_empty()));

    press_and_release(cx, "enter");
    assert!(!is_open(&view, cx));
    assert_eq!(view.read_with(cx, |view, _| view.changes.len()), 1);
}
