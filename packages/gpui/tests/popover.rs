use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, OpenHandle, Popover, Theme};

struct View {
    handle: OpenHandle,
    controlled: Option<bool>,
    disabled: bool,
    triggerless: bool,
    events: Vec<&'static str>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let opened = cx.entity().downgrade();
        let closed = opened.clone();
        let popover = Popover::new("share")
            .when(!self.triggerless, |popover| {
                popover.trigger(Button::new("trigger", "Share").disabled(self.disabled))
            })
        .handle(&self.handle)
        .on_open(move |_, cx| {
            opened.update(cx, |view, _| view.events.push("open")).ok();
        })
        .on_close(move |_, cx| {
            closed.update(cx, |view, _| view.events.push("close")).ok();
        })
        .child(Button::new("inside", "Copy"));
        let popover = match self.controlled {
            Some(open) => popover.open(open),
            None => popover,
        };

        div().size_full().child(popover)
    }
}

fn open(
    cx: &mut TestAppContext,
    controlled: Option<bool>,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);

    cx.add_window_view(|_, _| View {
        handle,
        controlled,
        disabled: false,
        triggerless: false,
        events: Vec::new(),
    })
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn click_trigger(cx: &mut VisualTestContext) {
    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
}

fn is_open(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

#[gpui::test]
fn click_opens_and_a_second_click_closes(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);

    click_trigger(cx);
    assert!(is_open(&view, cx));

    click_trigger(cx);
    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn escape_closes_and_returns_focus_to_the_trigger(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);

    cx.update(|window, cx| window.focus_next(cx));
    let trigger = focused(cx);
    click_trigger(cx);
    assert_ne!(focused(cx), trigger);
    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(!is_open(&view, cx));
    assert!(focused(cx).is_some());
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn click_outside_closes(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);

    click_trigger(cx);
    cx.simulate_click(point(px(300.0), px(300.0)), Modifiers::default());
    settle(cx);

    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn the_handle_opens_and_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(is_open(&view, cx));

    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);
    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn without_a_trigger_the_handle_still_opens_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    view.update(cx, |view, cx| {
        view.triggerless = true;
        cx.notify();
    });
    settle(cx);
    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(is_open(&view, cx));
}

#[gpui::test]
fn a_controlled_popover_only_asks(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, Some(false));

    click_trigger(cx);

    assert!(!is_open(&view, cx));
    assert_eq!(view.read_with(cx, |view, _| view.events.clone()), ["open"]);

    view.update(cx, |view, cx| {
        view.controlled = Some(true);
        cx.notify();
    });
    settle(cx);
    assert!(is_open(&view, cx));

    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(is_open(&view, cx));
    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["open", "close"]
    );
}

#[gpui::test]
fn a_disabled_trigger_does_not_open_it_by_mouse_or_keyboard(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, None);

    view.update(cx, |view, _| view.disabled = true);
    settle(cx);
    click_trigger(cx);
    assert!(!is_open(&view, cx));

    cx.update(|window, cx| window.focus_next(cx));
    cx.simulate_keystrokes("enter");
    settle(cx);
    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn opening_it_from_the_app_moves_focus_in_and_closing_gives_it_back(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, Some(false));

    cx.update(|window, cx| window.focus_next(cx));
    let trigger = focused(cx);
    assert!(trigger.is_some());

    view.update(cx, |view, cx| {
        view.controlled = Some(true);
        cx.notify();
    });
    settle(cx);

    assert!(focused(cx).is_some());
    assert_ne!(focused(cx), trigger);

    view.update(cx, |view, cx| {
        view.controlled = Some(false);
        cx.notify();
    });
    settle(cx);

    assert_eq!(focused(cx), trigger);
}

struct Plain;

impl Render for Plain {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Popover::new("share").trigger(Button::new("trigger", "Share"))
                .default_open(true)
                .child(Button::new("inside", "Copy")),
        )
    }
}

#[gpui::test]
fn a_popover_that_starts_open_takes_focus(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (_, cx) = cx.add_window_view(|_, _| Plain);

    settle(cx);

    assert!(focused(cx).is_some());
}
