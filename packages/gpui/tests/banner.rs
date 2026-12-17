use gpui::{
    Context, IntoElement, Keystroke, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use grid_gpui::{Appearance, Banner, BannerContent, Density, Theme};
use std::cell::Cell;
use std::rc::Rc;

struct Page {
    closed: Rc<Cell<usize>>,
    dismissible: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let closed = self.closed.clone();

        div().size_full().child(
            Banner::new("maintenance")
                .dismissible(self.dismissible)
                .on_close(move |_, _| closed.set(closed.get() + 1))
                .child(BannerContent::new("Maintenance on Sunday.")),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    dismissible: bool,
) -> (Rc<Cell<usize>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let closed = Rc::new(Cell::new(0));
    let page = Page {
        closed: closed.clone(),
        dismissible,
    };
    let (_, cx) = cx.add_window_view(|_, _| page);

    (closed, cx)
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
}

#[gpui::test]
fn the_close_button_reports_once_and_the_banner_is_gone(cx: &mut TestAppContext) {
    let (closed, cx) = open(cx, true);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    press(cx, "enter");

    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn without_dismissible_there_is_no_close_button(cx: &mut TestAppContext) {
    let (_, cx) = open(cx, false);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
}
