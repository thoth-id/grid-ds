use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, ScrollDelta,
    ScrollEvent, TestAppContext, TouchPhase, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, LogEntry, LogFilter, LogView, Theme, Tone};
use std::cell::RefCell;
use std::rc::Rc;
use std::time::{Duration, Instant};

#[derive(Default)]
struct Seen {
    filters: RefCell<Vec<LogFilter>>,
    follows: RefCell<Vec<bool>>,
}

struct View {
    entries: Rc<[LogEntry]>,
    follow: bool,
    seen: Rc<Seen>,
    show_filter: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (filters, follows) = (self.seen.clone(), self.seen.clone());

        div().w(px(400.0)).child(
            LogView::new("log")
                .entries(self.entries.clone())
                .follow(self.follow)
                .height(px(200.0))
                .show_filter(self.show_filter)
                .on_filter_change(move |filter, _, _| filters.filters.borrow_mut().push(filter))
                .on_follow_change(move |follow, _, _| follows.follows.borrow_mut().push(follow)),
        )
    }
}

fn entries(count: usize) -> Rc<[LogEntry]> {
    (0..count)
        .map(|index| {
            let tone = match index % 5 {
                3 => Tone::Warning,
                4 => Tone::Danger,
                _ => Tone::Neutral,
            };

            LogEntry::new(index.to_string(), format!("line {index}"))
                .clock(index as u32)
                .tone(tone)
        })
        .collect::<Vec<_>>()
        .into()
}

fn open(
    cx: &mut TestAppContext,
    count: usize,
    follow: bool,
    show_filter: bool,
) -> (gpui::Entity<View>, Rc<Seen>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let seen = Rc::new(Seen::default());
    let shared = seen.clone();
    let (view, cx) = cx.add_window_view(move |_, _| View {
        entries: entries(count),
        follow,
        seen: shared,
        show_filter,
    });

    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, seen, cx)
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
    settle(cx);
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}

fn append(view: &gpui::Entity<View>, count: usize, cx: &mut VisualTestContext) {
    view.update(cx, |view, cx| {
        view.entries = entries(view.entries.len() + count);
        cx.notify();
    });
    settle(cx);
}

fn wheel(cx: &mut VisualTestContext, dy: f32) {
    cx.simulate_event(ScrollEvent {
        position: point(px(100.0), px(100.0)),
        delta: ScrollDelta::Pixels(point(px(0.0), px(dy))),
        modifiers: Modifiers::default(),
        touch_phase: TouchPhase::Moved,
        source: Default::default(),
    });
    settle(cx);
}

#[gpui::test]
fn the_wheel_stops_and_resumes_following(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, 60, true, false);

    wheel(cx, 300.0);
    assert_eq!(*seen.follows.borrow(), [false]);

    wheel(cx, -5000.0);
    assert_eq!(*seen.follows.borrow(), [false, true]);
}

#[gpui::test]
fn the_log_follows_the_newest_line_until_the_reader_scrolls_up(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, 60, true, false);

    append(&view, 3, cx);
    assert!(
        seen.follows.borrow().is_empty(),
        "a log that follows never reports a change"
    );

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "home");
    assert_eq!(*seen.follows.borrow(), [false]);

    append(&view, 4, cx);
    assert_eq!(
        *seen.follows.borrow(),
        [false],
        "new lines do not pull the reader down"
    );

    press(cx, "end");
    assert_eq!(
        *seen.follows.borrow(),
        [false, true],
        "End resumes following"
    );
}

#[gpui::test]
fn the_new_lines_button_goes_to_the_end_and_resumes_following(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, 60, true, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "home");
    append(&view, 2, cx);

    cx.simulate_click(point(px(260.0), px(160.0)), Modifiers::default());
    settle(cx);

    assert_eq!(*seen.follows.borrow(), [false, true]);
}

#[gpui::test]
fn without_follow_the_log_never_scrolls_by_itself(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, 60, false, false);

    append(&view, 5, cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "end");
    press(cx, "home");

    assert!(seen.follows.borrow().is_empty());
}

#[gpui::test]
fn the_level_filter_reports_each_choice(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, 20, true, true);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "right");
    press(cx, "left");

    assert_eq!(
        *seen.filters.borrow(),
        [LogFilter::Warning, LogFilter::Danger, LogFilter::Warning]
    );
}

#[gpui::test]
fn only_the_lines_in_view_are_laid_out(cx: &mut TestAppContext) {
    let started = Instant::now();
    let (view, _, cx) = open(cx, 100_000, true, false);

    append(&view, 1, cx);

    assert!(
        started.elapsed() < Duration::from_secs(5),
        "100,000 lines took {:?}",
        started.elapsed()
    );
}
