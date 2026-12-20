use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Pagination, Theme};

struct View {
    page: usize,
    pages: Vec<usize>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().child(
            Pagination::new("rows")
                .page_count(5)
                .page(self.page)
                .on_page_change(move |page, _, cx| {
                    view.update(cx, |view, cx| {
                        view.pages.push(page);
                        view.page = page;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, page: usize) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| View {
        page,
        pages: Vec::new(),
    })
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
}

fn pages(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<usize> {
    view.read_with(cx, |view, _| view.pages.clone())
}

/// The buttons are 36px wide: previous, 1 to 5, next.
fn click(cx: &mut VisualTestContext, button: usize) {
    let x = 17.0 + 35.0 * button as f32;

    cx.simulate_click(point(px(x), px(18.0)), Modifiers::default());
}

#[gpui::test]
fn clicks_on_page_and_arrow_buttons_report_the_page(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 2);

    click(cx, 4);
    click(cx, 0);
    click(cx, 6);

    assert_eq!(pages(&view, cx), vec![4, 3, 4]);
}

#[gpui::test]
fn the_current_page_and_the_ends_report_nothing(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 1);

    click(cx, 1);
    click(cx, 0);

    assert_eq!(pages(&view, cx), Vec::<usize>::new());
}

#[gpui::test]
fn every_enabled_button_is_a_tab_stop_and_enter_picks_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 1);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    assert_eq!(
        pages(&view, cx),
        vec![2],
        "previous is disabled on the first page"
    );
}
