use gpui::{
    Context, Entity, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Date, DateTime, Density, ScheduleEvent, ScheduleSlot, Theme, Time, WeekView,
    Weekday,
};
use std::cell::RefCell;
use std::rc::Rc;

type Log = Rc<RefCell<Vec<String>>>;

struct View {
    events: Vec<ScheduleEvent>,
    keep: bool,
    log: Log,
    read_only: bool,
}

fn at(day: u8, hour: u8, minute: u8) -> DateTime {
    DateTime::new(
        Date {
            year: 2026,
            month: 12,
            day,
        },
        Time { hour, minute },
    )
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (view, log) = (cx.entity(), self.log.clone());
        let keep = self.keep;
        let (slot_log, create_log, select_log) = (log.clone(), log.clone(), log.clone());

        div().w(px(900.0)).child(
            WeekView::new("week")
                .events(self.events.clone())
                .date(Date {
                    year: 2026,
                    month: 12,
                    day: 16,
                })
                .now(at(16, 10, 20))
                .week_start(Weekday::Monday)
                .start_hour(8)
                .end_hour(18)
                .slot(ScheduleSlot::Half)
                .read_only(self.read_only)
                .on_slot_click(move |start, _, _, _| {
                    slot_log.borrow_mut().push(format!("slot {start}"))
                })
                .on_create(move |range, _, _| {
                    create_log
                        .borrow_mut()
                        .push(format!("create {} {}", range.start, range.end));
                })
                .on_select(move |event, _, _| {
                    select_log.borrow_mut().push(format!("open {}", event.id))
                })
                .on_event_change(move |event, change, _, cx| {
                    log.borrow_mut().push(format!(
                        "change {} {} {}",
                        event.id, change.start, change.end
                    ));

                    if keep {
                        let (id, change) = (event.id.clone(), change.clone());

                        view.update(cx, |view, cx| {
                            if let Some(event) = view.events.iter_mut().find(|event| event.id == id)
                            {
                                event.start = change.start;
                                event.end = Some(change.end);
                            }

                            cx.notify();
                        });
                    }
                }),
        )
    }
}

fn open(
    events: Vec<ScheduleEvent>,
    keep: bool,
    read_only: bool,
    cx: &mut TestAppContext,
) -> (Entity<View>, Log, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let log = Log::default();
    let shared = log.clone();
    let (view, cx) = cx.add_window_view(move |_, _| View {
        events,
        keep,
        log: shared,
        read_only,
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

fn focus_first(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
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

fn click(cx: &mut VisualTestContext, at: (f32, f32)) {
    drag(cx, at, at);
}

/// Returns the middle of a column, 0 for Monday: the border of the grid and the 64px gutter come
/// first.
fn column_x(index: usize) -> f32 {
    1.0 + 64.0 + (900.0 - 2.0 - 64.0) / 7.0 * (index as f32 + 0.5)
}

/// The height of an hour, such as 9.5 for 09:30, in a grid that starts at 8 with no all-day row:
/// the border and the 44px header come first, and an hour is 56px.
fn y(hour: f32) -> f32 {
    1.0 + 45.0 + (hour - 8.0) * 56.0
}

fn plain(id: &'static str, day: u8, from: (u8, u8), to: (u8, u8)) -> ScheduleEvent {
    ScheduleEvent::new(id, id, at(day, from.0, from.1)).end(at(day, to.0, to.1))
}

fn last(log: &Log) -> String {
    log.borrow().last().cloned().unwrap_or_default()
}

#[gpui::test]
fn overlapping_events_share_the_width_of_their_day(cx: &mut TestAppContext) {
    let events = vec![
        plain("a", 15, (9, 0), (10, 0)),
        plain("b", 15, (9, 30), (10, 30)),
        plain("c", 15, (9, 45), (10, 15)),
    ];
    let (_, log, cx) = open(events, false, false, cx);
    let lane = (900.0 - 2.0 - 64.0) / 7.0 / 3.0;
    let left = column_x(1) - lane * 1.5;

    click(cx, (left + lane * 0.5, y(9.1)));
    assert_eq!(last(&log), "open a");

    click(cx, (left + lane * 1.5, y(10.2)));
    assert_eq!(last(&log), "open b");

    click(cx, (left + lane * 2.5, y(10.1)));
    assert_eq!(last(&log), "open c");

    click(cx, (left + lane * 0.5, y(10.4)));
    assert_eq!(
        last(&log),
        "slot 2026-12-15T10:00",
        "the first lane is free again after a ends"
    );
}

#[gpui::test]
fn an_event_over_the_edge_of_the_hours_is_cut_and_one_outside_is_left_out(cx: &mut TestAppContext) {
    let events = vec![
        plain("early", 14, (7, 0), (8, 30)),
        plain("before", 14, (6, 0), (7, 30)),
        ScheduleEvent::new("night", "night", at(15, 22, 0)).end(at(16, 9, 0)),
        plain("late", 17, (17, 30), (19, 0)),
    ];
    let (_, log, cx) = open(events, false, false, cx);

    click(cx, (column_x(0), y(8.2)));
    assert_eq!(last(&log), "open early");

    click(cx, (column_x(2), y(8.5)));
    assert_eq!(
        last(&log),
        "open night",
        "an event of the day before shows from the first hour"
    );

    click(cx, (column_x(3), y(17.8)));
    assert_eq!(last(&log), "open late");

    log.borrow_mut().clear();
    focus_first(cx);
    press(cx, "enter");
    assert_eq!(
        last(&log),
        "open early",
        "the event outside the hours is not reachable"
    );
}

#[gpui::test]
fn a_click_on_an_empty_slot_reports_the_start_of_the_slot(cx: &mut TestAppContext) {
    let (_, log, cx) = open(Vec::new(), false, false, cx);

    click(cx, (column_x(4), y(11.1)));

    assert_eq!(last(&log), "slot 2026-12-18T11:00");

    click(cx, (column_x(6), y(17.9)));

    assert_eq!(last(&log), "slot 2026-12-20T17:30");
}

#[gpui::test]
fn dragging_over_empty_slots_creates_from_the_first_to_the_last_slot(cx: &mut TestAppContext) {
    let (_, log, cx) = open(Vec::new(), false, false, cx);

    drag(cx, (column_x(3), y(11.1)), (column_x(3), y(12.2)));
    assert_eq!(last(&log), "create 2026-12-17T11:00 2026-12-17T12:30");

    drag(cx, (column_x(3), y(15.2)), (column_x(3), y(14.1)));
    assert_eq!(
        last(&log),
        "create 2026-12-17T14:00 2026-12-17T15:30",
        "upwards gives the same range"
    );

    drag(cx, (column_x(3), y(17.7)), (column_x(3), y(19.0)));
    assert_eq!(
        last(&log),
        "create 2026-12-17T17:30 2026-12-17T18:00",
        "it stops at the last hour"
    );
}

#[gpui::test]
fn a_press_that_moves_less_than_five_pixels_is_a_click_and_escape_cancels_a_drag(
    cx: &mut TestAppContext,
) {
    let (_, log, cx) = open(Vec::new(), false, false, cx);

    drag(cx, (column_x(1), y(9.1)), (column_x(1) + 2.0, y(9.1) + 2.0));
    assert_eq!(last(&log), "slot 2026-12-15T09:00");

    log.borrow_mut().clear();
    mouse(cx, (column_x(1), y(9.1)), None);
    cx.simulate_event(MouseDownEvent {
        position: point(px(column_x(1)), px(y(9.1))),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    settle(cx);
    mouse(cx, (column_x(1), y(12.1)), Some(MouseButton::Left));
    press(cx, "escape");
    cx.simulate_event(MouseUpEvent {
        position: point(px(column_x(1)), px(y(12.1))),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);

    assert!(log.borrow().is_empty(), "{:?}", log.borrow());
}

#[gpui::test]
fn dragging_an_event_moves_it_by_the_grab_point_to_another_day_and_snaps_to_the_slot(
    cx: &mut TestAppContext,
) {
    let (view, log, cx) = open(vec![plain("e", 14, (9, 0), (10, 0))], true, false, cx);

    drag(cx, (column_x(0), y(9.5)), (column_x(2), y(11.5)));

    assert_eq!(last(&log), "change e 2026-12-16T11:00 2026-12-16T12:00");
    assert_eq!(log.borrow().len(), 1, "the drop is not also an open");
    view.read_with(cx, |view, _| {
        assert_eq!(view.events[0].start, at(16, 11, 0))
    });

    drag(cx, (column_x(2), y(11.5)), (column_x(2), y(16.0)));

    assert_eq!(last(&log), "change e 2026-12-16T15:30 2026-12-16T16:30");

    drag(cx, (column_x(2), y(15.6)), (column_x(2), y(17.99)));

    assert_eq!(
        last(&log),
        "change e 2026-12-16T17:30 2026-12-16T18:30",
        "the start stays inside the hours"
    );
}

#[gpui::test]
fn an_event_dropped_where_it_was_reports_nothing_and_an_event_the_app_ignores_goes_back(
    cx: &mut TestAppContext,
) {
    let (view, log, cx) = open(vec![plain("e", 14, (9, 0), (10, 0))], false, false, cx);

    drag(cx, (column_x(0), y(9.5)), (column_x(0), y(9.6)));
    assert!(log.borrow().is_empty());

    drag(cx, (column_x(0), y(9.5)), (column_x(1), y(12.5)));
    assert_eq!(log.borrow().len(), 1);
    view.read_with(cx, |view, _| assert_eq!(view.events[0].start, at(14, 9, 0)));

    click(cx, (column_x(0), y(9.5)));
    assert_eq!(last(&log), "open e");
}

#[gpui::test]
fn dragging_the_bottom_edge_resizes_to_the_slot_and_keeps_one_slot(cx: &mut TestAppContext) {
    let (view, log, cx) = open(vec![plain("e", 14, (9, 0), (10, 0))], true, false, cx);

    drag(cx, (column_x(0), y(10.0) - 3.0), (column_x(0), y(11.2)));

    assert_eq!(last(&log), "change e 2026-12-14T09:00 2026-12-14T11:00");
    view.read_with(cx, |view, _| {
        assert_eq!(view.events[0].end, Some(at(14, 11, 0)))
    });

    drag(cx, (column_x(0), y(11.0) - 3.0), (column_x(0), y(8.5)));

    assert_eq!(last(&log), "change e 2026-12-14T09:00 2026-12-14T09:30");
}

#[gpui::test]
fn a_read_only_grid_neither_creates_nor_moves_but_opens_events(cx: &mut TestAppContext) {
    let (_, log, cx) = open(vec![plain("e", 14, (9, 0), (10, 0))], true, true, cx);

    drag(cx, (column_x(3), y(11.1)), (column_x(3), y(12.2)));
    drag(cx, (column_x(0), y(9.5)), (column_x(2), y(11.5)));
    drag(cx, (column_x(0), y(10.0) - 3.0), (column_x(0), y(11.2)));
    assert!(log.borrow().is_empty(), "{:?}", log.borrow());

    click(cx, (column_x(0), y(9.5)));
    assert_eq!(last(&log), "open e");

    focus_first(cx);
    press(cx, "alt-down");
    assert_eq!(log.borrow().len(), 1, "the keys do not move it either");
}

fn week() -> Vec<ScheduleEvent> {
    vec![
        plain("mon-1", 14, (9, 0), (9, 30)),
        plain("mon-2", 14, (10, 0), (11, 0)),
        plain("wed-1", 16, (9, 15), (10, 0)),
        plain("wed-2", 16, (13, 0), (14, 0)),
        plain("fri-1", 18, (10, 0), (11, 30)),
    ]
}

#[gpui::test]
fn the_arrows_walk_the_events_of_a_day_and_jump_to_the_nearest_in_the_next_day_with_events(
    cx: &mut TestAppContext,
) {
    let (_, log, cx) = open(week(), false, false, cx);
    let open_focused = |cx: &mut VisualTestContext| {
        press(cx, "enter");
        last(&log)
    };

    focus_first(cx);
    assert_eq!(
        open_focused(cx),
        "open mon-1",
        "Tab lands on the first event"
    );

    press(cx, "down");
    assert_eq!(open_focused(cx), "open mon-2");

    press(cx, "down");
    assert_eq!(
        open_focused(cx),
        "open mon-2",
        "Down at the last event of a day stays"
    );

    press(cx, "right");
    assert_eq!(
        open_focused(cx),
        "open wed-1",
        "Tuesday has none, Wednesday's nearest in time to 10:00"
    );

    press(cx, "right");
    assert_eq!(open_focused(cx), "open fri-1");

    press(cx, "right");
    assert_eq!(open_focused(cx), "open fri-1");

    press(cx, "left");
    assert_eq!(
        open_focused(cx),
        "open wed-1",
        "from 10:00 the nearest of Wednesday is 09:15, not 13:00"
    );
}

#[gpui::test]
fn the_events_are_one_tab_stop_that_remembers_the_last_one(cx: &mut TestAppContext) {
    let (_, log, cx) = open(week(), false, false, cx);

    focus_first(cx);
    press(cx, "down");
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    cx.update(|window, cx| window.focus_prev(cx));
    settle(cx);
    press(cx, "enter");

    assert_eq!(last(&log), "open mon-2");
}

#[gpui::test]
fn alt_with_the_arrows_moves_an_event_by_a_slot_or_a_day_and_shift_changes_its_end(
    cx: &mut TestAppContext,
) {
    let (view, log, cx) = open(week(), true, false, cx);

    focus_first(cx);
    press(cx, "alt-down");
    assert_eq!(last(&log), "change mon-1 2026-12-14T09:30 2026-12-14T10:00");

    press(cx, "alt-up");
    press(cx, "alt-up");
    assert_eq!(last(&log), "change mon-1 2026-12-14T08:30 2026-12-14T09:00");

    press(cx, "alt-right");
    assert_eq!(last(&log), "change mon-1 2026-12-15T08:30 2026-12-15T09:00");

    press(cx, "shift-alt-down");
    assert_eq!(last(&log), "change mon-1 2026-12-15T08:30 2026-12-15T09:30");

    press(cx, "shift-alt-up");
    press(cx, "shift-alt-up");
    assert_eq!(
        last(&log),
        "change mon-1 2026-12-15T08:30 2026-12-15T09:00",
        "at least one slot long"
    );

    press(cx, "alt-left");
    press(cx, "alt-left");
    press(cx, "alt-up");
    assert_eq!(
        log.borrow().len(),
        8,
        "the first day and the first hour are limits"
    );

    press(cx, "enter");
    assert_eq!(
        last(&log),
        "open mon-1",
        "the event kept focus where the app moved it"
    );
    view.read_with(cx, |view, _| assert_eq!(view.events[0].start, at(14, 8, 0)));
}

#[gpui::test]
fn all_day_events_come_first_in_the_keyboard_order(cx: &mut TestAppContext) {
    let mut events = week();

    events.push(
        ScheduleEvent::new("holiday", "holiday", at(18, 0, 0))
            .end(at(18, 0, 0))
            .all_day(true),
    );

    let (_, log, cx) = open(events, false, false, cx);

    focus_first(cx);
    press(cx, "right");
    press(cx, "right");
    press(cx, "right");
    press(cx, "right");
    press(cx, "enter");

    assert_eq!(
        last(&log),
        "open fri-1",
        "from 09:00 the nearest in Friday is 10:00"
    );

    press(cx, "up");
    press(cx, "enter");

    assert_eq!(last(&log), "open holiday");

    press(cx, "down");
    press(cx, "enter");

    assert_eq!(last(&log), "open fri-1");
}
