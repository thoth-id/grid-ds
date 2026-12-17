use gpui::{
    Context, IntoElement, Keystroke, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use grid_gpui::{Appearance, Breadcrumb, BreadcrumbItem, Density, Theme};

struct Page {
    opened: Vec<&'static str>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Breadcrumb::new("path")
                .item(
                    BreadcrumbItem::new("Projects")
                        .on_click(cx.listener(|page, _, _, _| page.opened.push("projects"))),
                )
                .item(
                    BreadcrumbItem::new("Q4 report")
                        .on_click(cx.listener(|page, _, _, _| page.opened.push("report"))),
                )
                .item(BreadcrumbItem::new("Settings")),
        )
    }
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
fn tab_reaches_each_link_and_enter_runs_its_handler(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (page, cx) = cx.add_window_view(|_, _| Page { opened: Vec::new() });

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    assert_eq!(
        page.read_with(cx, |page, _| page.opened.clone()),
        ["projects", "report"]
    );
}
