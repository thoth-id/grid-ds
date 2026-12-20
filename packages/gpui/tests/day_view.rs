use gpui::{
    Context, Entity, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Date, DateTime, DayView, Density, ScheduleEvent, ScheduleResource, ScheduleSlot,
    Theme, Time,
};
use std::cell::RefCell;
use std::rc::Rc;

type Log = Rc<RefCell<Vec<String>>>;

struct View {
    events: Vec<ScheduleEvent>,
    log: Log,
}

fn at(hour: u8, minute: u8) -> DateTime {
    DateTime::new(
        Date {
            year: 2026,
            month: 12,
            day: 16,
        },
        Time { hour, minute },
    )
}

fn text(resource: &Option<gpui::SharedString>) -> &str {
    resource.as_ref().map_or("", |id| id.as_ref())
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (view, log) = (cx.entity(), self.log.clone());
        let (slot_log, create_log, select_log) = (log.clone(), log.clone(), log.clone());

        div().w(px(900.0)).child(
            DayView::new("day")
                .events(self.events.clone())
                .resources([
                    ScheduleResource::new("camila", "Camila"),
                    ScheduleResource::new("andre", "Andre"),
                ])
                .date(Date {
                    year: 2026,
                    month: 12,
                    day: 16,
                })
                .now(at(10, 20))
                .start_hour(9)
                .end_hour(15)
                .slot(ScheduleSlot::Quarter)
                .on_select(move |event, _, _| {
                    select_log.borrow_mut().push(format!("select {}", event.id));
                })
                .on_slot_click(move |start, resource, _, _| {
                    slot_log.borrow_mut().push(format!(
                        "slot {start} {}",
                        resource.map_or("", |id| id.as_ref())
                    ));
                })
                .on_create(move |range, _, _| {
                    create_log.borrow_mut().push(format!(
                        "create {} {} {}",
                        range.start,
                        range.end,
                        text(&range.resource_id)
                    ));
                })
                .on_event_change(move |event, change, _, cx| {
                    log.borrow_mut().push(format!(
                        "change {} {} {} {}",
                        event.id,
                        change.start,
                        change.end,
                        text(&change.resource_id)
                    ));

                    let (id, change) = (event.id.clone(), change.clone());

                    view.update(cx, |view, cx| {
                        if let Some(event) = view.events.iter_mut().find(|event| event.id == id) {
                            event.start = change.start;
                            event.end = Some(change.end);
                            event.resource_id = change.resource_id;
                        }

                        cx.notify();
                    });
                }),
        )
    }
}

fn open(
    events: Vec<ScheduleEvent>,
    cx: &mut TestAppContext,
) -> (Entity<View>, Log, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let log = Log::default();
    let shared = log.clone();
    let (view, cx) = cx.add_window_view(move |_, _| View {
        events,
        log: shared,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());

    (view, log, cx)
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

fn mouse(cx: &mut VisualTestContext, at: (f32, f32), button: Option<MouseButton>) {
    cx.simulate_event(MouseMoveEvent {
        position: point(px(at.0), px(at.1)),
        pressed_button: button,
        modifiers: Modifiers::default(),
    });
    settle(cx);
}

fn drag(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
    mouse(cx, from, None);
    cx.simulate_event(MouseDownEvent {
        position: point(px(from.0), px(from.1)),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    settle(cx);
    mouse(cx, to, Some(MouseButton::Left));
    cx.simulate_event(MouseUpEvent {
        position: point(px(to.0), px(to.1)),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);
}

/// Returns the middle of a resource column: the border and the 64px gutter come first, two columns
/// share the rest.
fn column_x(index: usize) -> f32 {
    1.0 + 64.0 + (900.0 - 2.0 - 64.0) / 2.0 * (index as f32 + 0.5)
}

/// The height of a time in an hour-9 grid: the border and the header (about 45px) come
/// first and a quarter of an hour is 18px.
fn y(hour: f32) -> f32 {
    1.0 + 45.0 + (hour - 9.0) * 72.0
}

fn last(log: &Log) -> String {
    log.borrow().last().cloned().unwrap_or_default()
}

#[gpui::test]
fn each_resource_has_a_column_and_a_click_or_a_drag_reports_the_resource_of_its_column(
    cx: &mut TestAppContext,
) {
    let (_, log, cx) = open(Vec::new(), cx);

    drag(cx, (column_x(1), y(10.1)), (column_x(1), y(10.1)));
    assert_eq!(last(&log), "slot 2026-12-16T10:00 andre");

    drag(cx, (column_x(0), y(11.05)), (column_x(0), y(11.6)));
    assert_eq!(
        last(&log),
        "create 2026-12-16T11:00 2026-12-16T11:45 camila"
    );
}

#[gpui::test]
fn an_event_dragged_to_another_column_changes_its_resource_and_keeps_its_length(
    cx: &mut TestAppContext,
) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("camila"),
        ScheduleEvent::new("f", "f", at(10, 0))
            .end(at(10, 30))
            .resource_id("andre"),
    ];
    let (view, log, cx) = open(events, cx);

    drag(cx, (column_x(0), y(10.5)), (column_x(1), y(12.5)));

    assert_eq!(
        last(&log),
        "change e 2026-12-16T12:00 2026-12-16T13:00 andre"
    );
    view.read_with(cx, |view, _| {
        assert_eq!(text(&view.events[0].resource_id), "andre")
    });
    assert_eq!(log.borrow().len(), 1);
}

#[gpui::test]
fn an_event_stays_in_the_column_of_its_resource_and_resizes_to_a_quarter_of_an_hour(
    cx: &mut TestAppContext,
) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("andre"),
    ];
    let (_, log, cx) = open(events, cx);

    drag(cx, (column_x(0), y(10.55)), (column_x(0), y(10.55)));
    assert_eq!(
        last(&log),
        "slot 2026-12-16T10:30 camila",
        "the event of andre is not in the column of camila"
    );

    drag(cx, (column_x(1), y(11.0) - 3.0), (column_x(1), y(10.1)));

    assert_eq!(
        last(&log),
        "change e 2026-12-16T10:00 2026-12-16T10:15 andre"
    );
}

#[gpui::test]
fn a_click_on_an_event_after_it_was_dragged_to_another_column_selects_it(cx: &mut TestAppContext) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("camila"),
    ];
    let (_, log, cx) = open(events, cx);

    drag(cx, (column_x(0), y(10.5)), (column_x(1), y(12.5)));
    assert_eq!(
        last(&log),
        "change e 2026-12-16T12:00 2026-12-16T13:00 andre"
    );

    drag(cx, (column_x(1), y(12.5)), (column_x(1), y(12.5)));

    assert_eq!(last(&log), "select e");
}

#[gpui::test]
fn enter_on_an_event_after_it_was_dragged_to_another_column_selects_it(cx: &mut TestAppContext) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("camila"),
    ];
    let (_, log, cx) = open(events, cx);

    drag(cx, (column_x(0), y(10.5)), (column_x(1), y(12.5)));
    cx.update(|window, cx| window.focus_next(cx));
    enter(cx);

    assert_eq!(last(&log), "select e");
}

#[gpui::test]
fn enter_on_an_event_selects_it(cx: &mut TestAppContext) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("camila"),
    ];
    let (_, log, cx) = open(events, cx);

    cx.update(|window, cx| window.focus_next(cx));
    enter(cx);

    assert_eq!(last(&log), "select e");
}

#[gpui::test]
fn dropping_an_event_does_not_also_select_it(cx: &mut TestAppContext) {
    let events = vec![
        ScheduleEvent::new("e", "e", at(10, 0))
            .end(at(11, 0))
            .resource_id("camila"),
    ];
    let (_, log, cx) = open(events, cx);

    drag(cx, (column_x(0), y(10.5)), (column_x(0), y(12.5)));

    assert_eq!(
        *log.borrow(),
        ["change e 2026-12-16T12:00 2026-12-16T13:00 camila"]
    );
}
