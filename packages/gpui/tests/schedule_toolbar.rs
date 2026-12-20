use gpui::{
    Context, Entity, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*, px,
};
use grid_gpui::{
    Appearance, Date, DateTime, Density, ScheduleToolbar, ScheduleView, Theme, Time, Weekday,
};

struct View {
    date: Date,
    view: ScheduleView,
}

fn day(day: u8) -> Date {
    Date {
        year: 2026,
        month: 12,
        day,
    }
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (dated, viewed) = (cx.entity(), cx.entity());

        div().w(px(900.0)).child(
            ScheduleToolbar::new("toolbar")
                .view(self.view)
                .date(self.date)
                .week_start(Weekday::Monday)
                .agenda_days(14)
                .now(DateTime::new(day(20), Time { hour: 9, minute: 0 }))
                .on_date_change(move |date, _, cx| {
                    let date = *date;

                    dated.update(cx, |view, cx| {
                        view.date = date;
                        cx.notify();
                    });
                })
                .on_view_change(move |view, _, cx| {
                    let view = *view;

                    viewed.update(cx, |state, cx| {
                        state.view = view;
                        cx.notify();
                    });
                }),
        )
    }
}

fn open(view: ScheduleView, cx: &mut TestAppContext) -> (Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (state, cx) = cx.add_window_view(move |_, _| View {
        date: day(16),
        view,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);

    (state, cx)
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

fn date(state: &Entity<View>, cx: &mut VisualTestContext) -> Date {
    state.read_with(cx, |state, _| state.date)
}

#[gpui::test]
fn today_goes_to_the_day_the_app_says_is_today(cx: &mut TestAppContext) {
    let (state, cx) = open(ScheduleView::Week, cx);

    press(cx, "enter");

    assert_eq!(date(&state, cx), day(20));
}

#[gpui::test]
fn previous_moves_by_the_unit_of_the_view_and_next_moves_back(cx: &mut TestAppContext) {
    for (view, previous) in [
        (ScheduleView::Day, day(15)),
        (ScheduleView::Week, day(9)),
        (ScheduleView::Agenda, day(2)),
        (
            ScheduleView::Month,
            Date {
                year: 2026,
                month: 11,
                day: 16,
            },
        ),
    ] {
        let (state, cx) = open(view, cx);

        tab(cx);
        press(cx, "enter");
        assert_eq!(date(&state, cx), previous, "{view:?}");

        tab(cx);
        press(cx, "enter");
        assert_eq!(date(&state, cx), day(16), "{view:?}");
    }
}

#[gpui::test]
fn the_view_switch_reports_the_chosen_view(cx: &mut TestAppContext) {
    let (state, cx) = open(ScheduleView::Week, cx);

    tab(cx);
    tab(cx);
    tab(cx);
    press(cx, "right");

    assert_eq!(
        state.read_with(cx, |state, _| state.view),
        ScheduleView::Month
    );
}
