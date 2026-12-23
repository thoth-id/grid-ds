use gpui::{
    AppContext, Context, IntoElement, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use gpui_base::Root;
use grid_gpui::{Appearance, Density, Theme, Toast};
use std::cell::Cell;
use std::rc::Rc;
use std::time::Duration;

struct Empty;

impl Render for Empty {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full()
    }
}

fn start(cx: &mut TestAppContext) -> &mut VisualTestContext {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let window = cx.add_window(|window, cx| {
        let view = cx.new(|_| Empty);

        Root::new(view, window, cx)
    });

    VisualTestContext::from_window(window.into(), cx).into_mut()
}

fn counted(closed: &Rc<Cell<usize>>) -> impl Fn(&mut gpui::App) + 'static {
    let closed = closed.clone();

    move |_| closed.set(closed.get() + 1)
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.run_until_parked();
}

#[gpui::test]
fn a_toast_closes_by_itself_after_five_seconds_and_calls_on_close_once(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| Toast::show(cx, Toast::new("Saved").on_close(counted(&closed))));
    settle(cx);
    cx.executor().advance_clock(Duration::from_millis(4900));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.executor().advance_clock(Duration::from_millis(200));
    settle(cx);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_persistent_toast_stays_until_it_is_closed(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    let id = cx.update(|_, cx| {
        Toast::show(
            cx,
            Toast::new("Saved").persistent().on_close(counted(&closed)),
        )
    });
    cx.executor().advance_clock(Duration::from_secs(60));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.update(|_, cx| {
        Toast::close(cx, id);
        Toast::close(cx, id);
    });
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_fourth_toast_pushes_the_oldest_out(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| {
        for title in ["One", "Two", "Three"] {
            Toast::show(
                cx,
                Toast::new(title).persistent().on_close(counted(&closed)),
            );
        }
    });
    assert_eq!(closed.get(), 0);

    cx.update(|_, cx| Toast::show(cx, Toast::new("Four").persistent()));
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_toast_can_be_made_from_a_string(cx: &mut TestAppContext) {
    let cx = start(cx);

    let first = cx.update(|_, cx| Toast::show(cx, "One"));
    let second = cx.update(|_, cx| Toast::show(cx, "Two"));

    assert_ne!(first, second);
}
