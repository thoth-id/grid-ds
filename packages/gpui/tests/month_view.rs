use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*, px,
};
use grid_gpui::{
    Appearance, Date, DateTime, Density, MonthView, ScheduleEvent, Theme, Time, Weekday,
};
use std::cell::RefCell;
use std::rc::Rc;

type Log = Rc<RefCell<Vec<String>>>;

struct View {
    events: Vec<ScheduleEvent>,
    log: Log,
}

fn at(day: u8, hour: u8) -> DateTime {
    DateTime::new(
        Date {
            year: 2026,
            month: 12,
            day,
        },
        Time { hour, minute: 0 },
    )
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (day_log, select_log) = (self.log.clone(), self.log.clone());

        div().w(px(900.0)).child(
            MonthView::new("month")
                .events(self.events.clone())
                .date(Date {
                    year: 2026,
                    month: 12,
                    day: 16,
                })
                .now(at(16, 10))
                .week_start(Weekday::Monday)
                .max_events(2)
                .on_day_click(move |date, _, _| day_log.borrow_mut().push(format!("day {date}")))
                .on_select(move |event, _, _| {
                    select_log.borrow_mut().push(format!("open {}", event.id))
                }),
        )
    }
}

fn open(events: Vec<ScheduleEvent>, cx: &mut TestAppContext) -> (Log, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let log = Log::default();
    let shared = log.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View {
        events,
        log: shared,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());

    (log, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn press(cx: &mut VisualTestContext, keys: &str) {
    if keys == "enter" {
        let keystroke = Keystroke::parse("enter").expect("a key");

        cx.simulate_event(KeyDownEvent {
            keystroke: keystroke.clone(),
            is_held: false,
            prefer_character_input: false,
        });
        cx.simulate_event(KeyUpEvent { keystroke });
    } else {
        cx.simulate_keystrokes(keys);
    }

    settle(cx);
}

fn tab(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
}

fn last(log: &Log) -> String {
    log.borrow().last().cloned().unwrap_or_default()
}

fn events() -> Vec<ScheduleEvent> {
    vec![
        ScheduleEvent::new("a", "Alpha", at(16, 9)).end(at(16, 10)),
        ScheduleEvent::new("b", "Bravo", at(16, 10)).end(at(16, 11)),
        ScheduleEvent::new("c", "Charlie", at(16, 11)).end(at(16, 12)),
        ScheduleEvent::new("d", "Delta", at(16, 12)).end(at(16, 13)),
        ScheduleEvent::new("trip", "Trip", at(17, 0))
            .end(at(19, 0))
            .all_day(true),
    ]
}

#[gpui::test]
fn the_days_are_one_tab_stop_that_starts_on_the_visible_date_and_the_arrows_move_it(
    cx: &mut TestAppContext,
) {
    let (log, cx) = open(Vec::new(), cx);

    tab(cx);
    press(cx, "enter");
    assert_eq!(last(&log), "day 2026-12-16");

    press(cx, "right");
    press(cx, "enter");
    assert_eq!(last(&log), "day 2026-12-17");

    press(cx, "down");
    press(cx, "enter");
    assert_eq!(last(&log), "day 2026-12-24");

    press(cx, "left");
    press(cx, "up");
    press(cx, "up");
    press(cx, "enter");
    assert_eq!(last(&log), "day 2026-12-09");

    press(cx, "down");
    press(cx, "down");
    press(cx, "down");
    press(cx, "down");
    press(cx, "enter");
    assert_eq!(
        last(&log),
        "day 2026-12-30",
        "the fourth Down would leave the grid"
    );
}

#[gpui::test]
fn the_roving_day_is_remembered_when_focus_leaves_and_returns(cx: &mut TestAppContext) {
    let (log, cx) = open(Vec::new(), cx);

    tab(cx);
    press(cx, "right");
    press(cx, "right");
    cx.update(|window, cx| window.focus_prev(cx));
    settle(cx);
    tab(cx);
    press(cx, "enter");

    assert_eq!(last(&log), "day 2026-12-18");
}

#[gpui::test]
fn a_day_shows_its_first_events_and_a_popover_lists_the_rest(cx: &mut TestAppContext) {
    let (log, cx) = open(events(), cx);

    tab(cx);
    tab(cx);
    press(cx, "enter");
    assert_eq!(last(&log), "open a");

    tab(cx);
    press(cx, "enter");
    assert_eq!(last(&log), "open b");

    tab(cx);
    press(cx, "enter");
    tab(cx);
    tab(cx);
    tab(cx);
    tab(cx);
    press(cx, "enter");

    assert_eq!(
        last(&log),
        "open d",
        "the popover lists every event of the day, not only the hidden ones"
    );
}

#[gpui::test]
fn a_multi_day_event_shows_on_each_of_its_days(cx: &mut TestAppContext) {
    let (log, cx) = open(events(), cx);

    tab(cx);
    press(cx, "right");
    tab(cx);
    press(cx, "enter");
    assert_eq!(last(&log), "open trip");

    press(cx, "enter");
    assert_eq!(last(&log), "open trip");
}
