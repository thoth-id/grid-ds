use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, TabItem, Tabs, Theme};

struct View {
    after: FocusHandle,
    before: FocusHandle,
    value: SharedString,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div()
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                Tabs::new("project")
                    .label("Project")
                    .items([
                        TabItem::new("overview", "Overview").content(div().child("Overview body")),
                        TabItem::new("tasks", "Tasks").count(12).disabled(true),
                        TabItem::new("files", "Files").count(4),
                        TabItem::new("settings", "Settings"),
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

    cx.add_window_view(|window, cx| {
        let before = cx.focus_handle().tab_stop(true);
        before.focus(window, cx);

        View {
            after: cx.focus_handle().tab_stop(true),
            before,
            value: "overview".into(),
        }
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

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.value.to_string())
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn a_click_chooses_a_tab_and_a_disabled_one_ignores_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.simulate_click(point(px(190.0), px(28.0)), Modifiers::default());
    assert_eq!(value(&view, cx), "files");

    cx.simulate_click(point(px(130.0), px(28.0)), Modifiers::default());
    assert_eq!(value(&view, cx), "files", "tasks is disabled");
}

#[gpui::test]
fn arrows_choose_skip_disabled_tabs_and_wrap_and_home_end_jump(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&view, cx), "files");

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&view, cx), "settings");

    settle(cx);
    press(cx, "right");
    assert_eq!(value(&view, cx), "overview", "wraps at the end");

    settle(cx);
    press(cx, "left");
    assert_eq!(value(&view, cx), "settings");

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&view, cx), "overview");
}

#[gpui::test]
fn the_tabs_are_one_tab_stop_and_the_panel_is_the_next(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let after = view.read_with(cx, |view, _| view.after.clone());

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(!after.is_focused(window), "the panel comes before the rest");
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
}

#[gpui::test]
fn the_tab_stop_follows_the_choice(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let after = view.read_with(cx, |view, _| view.after.clone());

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "end");
    assert_eq!(value(&view, cx), "settings");

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window), "the chosen tab has no panel");
    });
}
