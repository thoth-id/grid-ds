use gpui::{
    Context, Entity, FocusHandle, IntoElement, Modifiers, Render, SharedString, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputOption, InputSelect, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    value: Option<SharedString>,
    changes: Vec<SharedString>,
    locked: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let options = [
            InputOption::new("free", "Free"),
            InputOption::new("pro", "Pro"),
            InputOption::new("team", "Team").disabled(true),
            InputOption::new("business", "Business"),
            InputOption::new("enterprise", "Enterprise").disabled(true),
        ];

        div().size_full().child(
            InputSelect::new("plan", options)
                .handle(&self.handle)
                .value(self.value.clone())
                .locked(self.locked)
                .on_value_change(move |value, _, cx| {
                    let value = value.clone();

                    view.update(cx, |view, cx| {
                        view.value = Some(value.clone());
                        view.changes.push(value);
                        cx.notify();
                    });
                }),
        )
    }
}

fn open<'a>(
    value: Option<&'static str>,
    locked: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);

    cx.add_window_view(|_, _| View {
        handle,
        value: value.map(Into::into),
        changes: Vec::new(),
        locked,
    })
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn press(cx: &mut VisualTestContext, keys: &str) {
    cx.simulate_keystrokes(keys);
    settle(cx);
}

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| {
        view.changes.iter().map(ToString::to_string).collect()
    })
}

fn focus_trigger(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));

    focused(cx)
}

#[gpui::test]
fn enter_opens_and_arrows_then_enter_choose_an_option(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter");
    assert!(is_open(&view, cx));

    press(cx, "down enter");

    assert_eq!(changes(&view, cx), ["pro"]);
    assert!(!is_open(&view, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn space_up_and_down_open_the_list_too(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);

    focus_trigger(cx);

    for key in ["space", "up", "down"] {
        press(cx, key);
        assert!(is_open(&view, cx), "{key} opens");
        press(cx, "escape");
        assert!(!is_open(&view, cx));
    }
}

#[gpui::test]
fn disabled_options_are_skipped_and_the_ends_wrap(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);

    focus_trigger(cx);
    press(cx, "enter down down enter");
    assert_eq!(changes(&view, cx), ["business"]);

    press(cx, "enter down enter");
    assert_eq!(changes(&view, cx), ["business", "free"]);

    press(cx, "enter up enter");
    assert_eq!(changes(&view, cx), ["business", "free", "business"]);
}

#[gpui::test]
fn home_and_end_go_to_the_first_and_last_enabled_options(cx: &mut TestAppContext) {
    let (view, cx) = open(Some("pro"), false, cx);

    focus_trigger(cx);
    press(cx, "enter end enter");
    assert_eq!(changes(&view, cx), ["business"]);

    press(cx, "enter home enter");
    assert_eq!(changes(&view, cx), ["business", "free"]);
}

#[gpui::test]
fn the_list_opens_on_the_chosen_option_and_choosing_it_again_changes_nothing(
    cx: &mut TestAppContext,
) {
    let (view, cx) = open(Some("pro"), false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter enter");

    assert!(changes(&view, cx).is_empty());
    assert!(!is_open(&view, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn escape_closes_without_choosing_and_returns_focus_to_the_box(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter down escape");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn clicking_the_box_opens_and_clicking_an_option_chooses_it(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);

    settle(cx);
    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert!(is_open(&view, cx));

    cx.simulate_click(
        point(px(40.0), px(40.0 + 36.0 + 18.0)),
        Modifiers::default(),
    );
    settle(cx);

    assert_eq!(changes(&view, cx), ["pro"]);
    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn clicking_a_disabled_option_does_nothing(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);

    settle(cx);
    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    cx.simulate_click(
        point(px(40.0), px(40.0 + 72.0 + 18.0)),
        Modifiers::default(),
    );
    settle(cx);

    assert!(changes(&view, cx).is_empty());
    assert!(is_open(&view, cx));
}

#[gpui::test]
fn a_locked_select_keeps_focus_but_never_opens(cx: &mut TestAppContext) {
    let (view, cx) = open(Some("pro"), true, cx);
    let trigger = focus_trigger(cx);

    press(cx, "enter down space");

    assert!(trigger.is_some());
    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn the_app_can_open_the_list_from_code(cx: &mut TestAppContext) {
    let (view, cx) = open(None, false, cx);
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    settle(cx);
    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(is_open(&view, cx));

    press(cx, "enter");
    assert_eq!(changes(&view, cx), ["free"]);
}
