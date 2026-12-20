use gpui::{
    Context, FocusHandle, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render,
    SharedString, TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, IconName, TabBar, TabBarItem, Theme};

struct View {
    after: FocusHandle,
    value: SharedString,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div()
            .w(px(500.0))
            .child(
                TabBar::new("tabs")
                    .items([
                        TabBarItem::new("home", "Home", IconName::Home),
                        TabBarItem::new("orders", "Orders", IconName::Inbox).disabled(true),
                        TabBarItem::new("wallet", "Wallet", IconName::AccountBalanceWallet)
                            .badge(120),
                        TabBarItem::new("help", "Help", IconName::Help),
                        TabBarItem::new("profile", "Profile", IconName::Person),
                        TabBarItem::new("extra", "Extra", IconName::Add),
                    ])
                    .value(self.value.clone())
                    .on_value_change(move |value, _, cx| {
                        view.update(cx, |view, cx| {
                            view.value = value.clone();
                            cx.notify();
                        })
                    }),
            )
            .child(div().id("after").size(px(10.0)).track_focus(&self.after))
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, cx| View {
        after: cx.focus_handle().tab_stop(true),
        value: "home".into(),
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
    settle(cx);
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.value.to_string())
}

#[gpui::test]
fn arrows_move_focus_without_choosing_and_enter_chooses(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&view, cx), "home", "moving focus does not navigate");

    press(cx, "enter");
    assert_eq!(value(&view, cx), "wallet", "the disabled item is skipped");

    press(cx, "end");
    press(cx, "enter");
    assert_eq!(value(&view, cx), "profile", "the sixth item is never shown");

    press(cx, "right");
    press(cx, "enter");
    assert_eq!(value(&view, cx), "home", "wraps at the end");

    press(cx, "left");
    press(cx, "enter");
    assert_eq!(value(&view, cx), "profile");

    press(cx, "home");
    press(cx, "enter");
    assert_eq!(value(&view, cx), "home");
}

#[gpui::test]
fn a_click_chooses_an_item_and_a_disabled_one_ignores_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    settle(cx);
    cx.simulate_click(point(px(250.0), px(28.0)), Modifiers::default());
    assert_eq!(value(&view, cx), "wallet");

    cx.simulate_click(point(px(150.0), px(28.0)), Modifiers::default());
    assert_eq!(value(&view, cx), "wallet", "orders is disabled");

    cx.simulate_click(point(px(490.0), px(28.0)), Modifiers::default());
    assert_eq!(
        value(&view, cx),
        "profile",
        "the last of five items fills the edge"
    );
}

#[gpui::test]
fn the_bar_is_one_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let after = view.read_with(cx, |view, _| view.after.clone());

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(!after.is_focused(window), "the bar takes focus first");
        window.focus_next(cx);
        assert!(
            after.is_focused(window),
            "Tab leaves the bar after one stop"
        );
    });
}
