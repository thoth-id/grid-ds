use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, BarChart, BarSeries, ChartThreshold, Density, LineChart, LinePoint, LineSeries,
    Sparkline, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;

type Reads = Rc<RefCell<Vec<Option<usize>>>>;

#[derive(Clone, Copy)]
enum Kind {
    Bars,
    Grouped,
    Line,
    BadBars,
    BadLine,
}

struct Page {
    kind: Kind,
    reads: Reads,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let reads = self.reads.clone();
        let record = move |index: Option<usize>, _: &mut Window, _: &mut gpui::App| {
            reads.borrow_mut().push(index);
        };
        let root = div().w(px(600.0));

        match self.kind {
            Kind::Bars => root.child(
                BarChart::new("bars")
                    .label("Orders")
                    .categories(["A", "B", "C", "D"])
                    .data([10.0, 20.0, 30.0, 40.0])
                    .height(200.0)
                    .on_active_change(record),
            ),
            Kind::Grouped => root.child(
                BarChart::new("bars")
                    .categories(["A", "B", "C", "D"])
                    .series([
                        BarSeries::new("This", [10.0, 20.0, 30.0, 40.0]),
                        BarSeries::new("Last", [5.0, 15.0, 25.0, 35.0]),
                    ])
                    .height(200.0)
                    .on_active_change(record),
            ),
            Kind::BadBars => root.child(
                BarChart::new("bars")
                    .categories(["A", "B", "C"])
                    .data([f64::NAN, f64::INFINITY, 30.0])
                    .thresholds([
                        ChartThreshold::new(f64::NEG_INFINITY),
                        ChartThreshold::new(f64::NAN),
                    ])
                    .height(200.0),
            ),
            Kind::BadLine => root.child(
                LineChart::new("line")
                    .series([LineSeries::new(
                        "p95",
                        [LinePoint::new(0.0, 5.0), LinePoint::new(1.0, 9.0)],
                    )])
                    .thresholds([
                        ChartThreshold::new(f64::INFINITY),
                        ChartThreshold::new(f64::NAN),
                    ])
                    .y_min(f64::NAN)
                    .y_max(f64::INFINITY)
                    .height(200.0),
            ),
            Kind::Line => root.child(
                LineChart::new("line")
                    .series([LineSeries::new(
                        "p95",
                        (0..5).map(|x| LinePoint::new(f64::from(x), f64::from(x * x))),
                    )])
                    .height(200.0)
                    .on_active_change(record),
            ),
        }
    }
}

fn open(cx: &mut TestAppContext, kind: Kind) -> (Reads, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let reads = Reads::default();
    let page_reads = reads.clone();
    let (_, cx) = cx.add_window_view(move |_, _| Page {
        kind,
        reads: page_reads,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (reads, cx)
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
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn hover(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_mouse_move(point(px(x), px(y)), None, Modifiers::default());
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn the_arrow_keys_read_the_bars_one_by_one(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Bars);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "right");
    press(cx, "end");
    press(cx, "right");
    press(cx, "home");
    press(cx, "left");

    assert_eq!(
        *reads.borrow(),
        [Some(1), Some(2), Some(3), Some(0)],
        "keys that stay on the same bar report nothing"
    );
}

#[gpui::test]
fn escape_closes_the_popover_until_the_next_key(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Bars);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "escape");
    press(cx, "right");

    assert_eq!(*reads.borrow(), [Some(1), None, Some(2)]);
}

#[gpui::test]
fn grouped_bars_are_read_bar_by_bar_and_report_their_category(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Grouped);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "right");
    press(cx, "right");
    press(cx, "right");

    assert_eq!(*reads.borrow(), [Some(0), Some(1), Some(2)]);
}

#[gpui::test]
fn hovering_a_category_shows_it_and_leaving_the_plot_hides_it(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Bars);

    hover(cx, 580.0, 60.0);
    hover(cx, 575.0, 80.0);
    hover(cx, 40.0, 60.0);
    hover(cx, 580.0, 195.0);

    assert_eq!(*reads.borrow(), [Some(3), Some(0), None]);
}

#[gpui::test]
fn the_pointer_wins_over_the_keyboard_while_it_is_over_a_category(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Bars);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    hover(cx, 580.0, 60.0);
    hover(cx, 580.0, 195.0);

    assert_eq!(*reads.borrow(), [Some(1), Some(3), Some(1)]);
}

#[gpui::test]
fn line_points_follow_the_keys_and_the_nearest_column_follows_the_pointer(cx: &mut TestAppContext) {
    let (reads, cx) = open(cx, Kind::Line);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "end");
    press(cx, "left");
    hover(cx, 40.0, 60.0);

    assert_eq!(*reads.borrow(), [Some(1), Some(4), Some(3), Some(0)]);

    hover(cx, 580.0, 60.0);

    assert_eq!(reads.borrow().last(), Some(&Some(4)));
}

#[gpui::test]
fn charts_without_data_draw_nothing_and_do_not_panic(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Dark, Density::Compact), cx).expect("fonts load");
    });

    let (_, cx) = cx.add_window_view(|_, _| EmptyPage);

    cx.update(|window, cx| window.draw(cx).clear(cx));
    hover(cx, 100.0, 60.0);
}

struct EmptyPage;

impl Render for EmptyPage {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .w(px(300.0))
            .child(Sparkline::new("none"))
            .child(BarChart::new("bars"))
            .child(LineChart::new("line"))
    }
}

#[gpui::test]
fn bars_with_values_that_are_not_finite_still_draw(cx: &mut TestAppContext) {
    open(cx, Kind::BadBars);
}

#[gpui::test]
fn a_line_with_limits_that_are_not_finite_still_draws(cx: &mut TestAppContext) {
    open(cx, Kind::BadLine);
}
