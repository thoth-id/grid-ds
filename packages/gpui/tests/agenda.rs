use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*, px,
};
use grid_gpui::{Agenda, Appearance, Date, DateTime, Density, ScheduleEvent, Theme, Time};
use std::cell::RefCell;
use std::rc::Rc;

type Log = Rc<RefCell<Vec<String>>>;

struct View {
    from: Option<Date>,
    selectable: bool,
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

fn events() -> Vec<ScheduleEvent> {
    vec![
        ScheduleEvent::new("past", "past", at(10, 9)).end(at(10, 10)),
        ScheduleEvent::new("a", "a", at(16, 9)).end(at(16, 10)),
        ScheduleEvent::new("b", "b", at(16, 11)).end(at(16, 12)),
        ScheduleEvent::new("c", "c", at(20, 9)).end(at(20, 10)),
        ScheduleEvent::new("d", "d", at(28, 9)).end(at(28, 10)),
        ScheduleEvent::new("e", "e", at(28, 14)).end(at(28, 15)),
    ]
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (more_log, select_log) = (self.log.clone(), self.log.clone());
        let mut agenda = Agenda::new("agenda")
            .events(events())
            .page_size(2)
            .on_load_more(move |_, _| more_log.borrow_mut().push("more".into()));

        if let Some(from) = self.from {
            agenda = agenda.date(from);
        }

        if self.selectable {
            agenda = agenda.on_select(move |event, _, _| {
                select_log.borrow_mut().push(format!("open {}", event.id))
            });
        }

        div().w(px(900.0)).child(agenda)
    }
}

fn open(
    from: Option<Date>,
    selectable: bool,
    cx: &mut TestAppContext,
) -> (Log, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let log = Log::default();
    let shared = log.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View {
        from,
        selectable,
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

fn enter(cx: &mut VisualTestContext) {
    let keystroke = Keystroke::parse("enter").expect("a key");

    cx.simulate_event(KeyDownEvent {
        keystroke: keystroke.clone(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent { keystroke });
    settle(cx);
}

fn tab(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
}

/// Starts from outside the list and opens `count` focusable things in turn, saying which they were.
fn walk(count: usize, log: &Log, cx: &mut VisualTestContext) -> String {
    log.borrow_mut().clear();
    cx.update(|window, cx| window.blur(cx));

    for _ in 0..count {
        tab(cx);
        enter(cx);
    }

    log.borrow().join(",")
}

#[gpui::test]
fn the_rows_are_buttons_only_with_a_select_handler(cx: &mut TestAppContext) {
    let (log, cx) = open(None, false, cx);

    assert_eq!(
        walk(1, &log, cx),
        "more",
        "only the Load more button takes focus"
    );
}

#[gpui::test]
fn it_lists_a_page_of_events_in_time_order_and_load_more_adds_a_page(cx: &mut TestAppContext) {
    let (log, cx) = open(None, true, cx);

    assert_eq!(walk(3, &log, cx), "open past,open a,more");
    assert_eq!(walk(5, &log, cx), "open past,open a,open b,open c,more");
}

#[gpui::test]
fn the_list_starts_at_the_date_and_load_more_goes_away_when_the_events_run_out(
    cx: &mut TestAppContext,
) {
    let (log, cx) = open(
        Some(Date {
            year: 2026,
            month: 12,
            day: 16,
        }),
        true,
        cx,
    );

    assert_eq!(walk(3, &log, cx), "open a,open b,more");
    assert_eq!(walk(5, &log, cx), "open a,open b,open c,open d,more");
    assert_eq!(
        walk(6, &log, cx),
        "open a,open b,open c,open d,open e,open a",
        "no button is left, so Tab wraps"
    );
}
