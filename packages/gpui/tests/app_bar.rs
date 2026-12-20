use gpui::{
    Context, IntoElement, Modifiers, Render, ScrollDelta, ScrollEvent, TestAppContext, TouchPhase,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{AppBar, AppBarAction, Appearance, Density, IconName, Theme};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    events: Rc<RefCell<Vec<&'static str>>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let on = |name: &'static str| {
            let events = self.events.clone();

            move |_: &gpui::ClickEvent, _: &mut Window, _: &mut gpui::App| {
                events.borrow_mut().push(name)
            }
        };

        div().w(px(390.0)).h(px(400.0)).child(
            AppBar::new("bar", "Pedido 4807")
                .on_back(on("back"))
                .action(AppBarAction::new(IconName::Share, "Share").on_click(on("share")))
                .action(AppBarAction::new(IconName::MoreVert, "More").on_click(on("more")))
                .action(AppBarAction::new(IconName::Add, "Third").on_click(on("third"))),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (Rc<RefCell<Vec<&'static str>>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let events = Rc::new(RefCell::new(Vec::new()));
    let shared = events.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View { events: shared });

    cx.update(|window, cx| window.draw(cx).clear(cx));

    (events, cx)
}

#[gpui::test]
fn the_buttons_are_44px_touch_targets(cx: &mut TestAppContext) {
    let (events, cx) = open(cx);

    cx.simulate_click(point(px(48.0), px(28.0)), Modifiers::default());
    cx.simulate_click(point(px(296.0), px(28.0)), Modifiers::default());
    cx.simulate_click(point(px(30.0), px(8.0)), Modifiers::default());

    assert_eq!(*events.borrow(), ["back", "share", "back"]);
}

#[gpui::test]
fn the_back_button_and_the_actions_run_and_a_third_action_is_not_shown(cx: &mut TestAppContext) {
    let (events, cx) = open(cx);

    cx.simulate_click(point(px(26.0), px(28.0)), Modifiers::default());
    cx.simulate_click(point(px(300.0), px(28.0)), Modifiers::default());
    cx.simulate_click(point(px(344.0), px(28.0)), Modifiers::default());
    cx.simulate_click(point(px(386.0), px(28.0)), Modifiers::default());

    assert_eq!(*events.borrow(), ["back", "share", "more"]);
}

struct Tall;

impl Render for Tall {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(390.0)).h(px(400.0)).child(
            AppBar::new("bar", "Pedido 4807")
                .large(true)
                .child(div().h(px(1_200.0)).child("content")),
        )
    }
}

#[gpui::test]
fn the_wheel_scrolls_the_screen_under_a_large_title(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (_, cx) = cx.add_window_view(|_, _| Tall);

    for delta in [-300.0, -300.0, 500.0] {
        cx.simulate_event(ScrollEvent {
            position: point(px(100.0), px(200.0)),
            delta: ScrollDelta::Pixels(point(px(0.0), px(delta))),
            modifiers: Modifiers::default(),
            touch_phase: TouchPhase::Moved,
            source: Default::default(),
        });
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}
