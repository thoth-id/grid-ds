use gpui::{
    Axis, Context, FocusHandle, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render,
    TestAppContext, VisualTestContext, Window, div, prelude::*,
};
use grid_gpui::{Appearance, Button, Density, Theme, Toolbar};

struct View {
    after: FocusHandle,
    axis: Axis,
    before: FocusHandle,
    picked: Vec<&'static str>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let button = |name: &'static str| {
            let view = view.clone();

            Button::new(name, name)
                .on_click(move |_, _, cx| view.update(cx, |view, _| view.picked.push(name)))
        };

        div()
            .child(div().size_4().track_focus(&self.before))
            .child(
                Toolbar::new("tools")
                    .orientation(self.axis)
                    .child(button("a"))
                    .child(button("b").disabled(true))
                    .separator()
                    .child(button("c"))
                    .child(button("d")),
            )
            .child(div().size_4().track_focus(&self.after))
    }
}

fn open(cx: &mut TestAppContext, axis: Axis) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, cx| View {
        after: cx.focus_handle().tab_stop(true),
        axis,
        before: cx.focus_handle().tab_stop(true),
        picked: Vec::new(),
    });

    cx.update(|window, cx| window.focus(&view.read(cx).before.clone(), cx));

    (view, cx)
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn enter(cx: &mut VisualTestContext) {
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    settle(cx);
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
    cx.run_until_parked();
}

/// Activates the focused control and says which one it was.
fn focused(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> &'static str {
    let before = view.read_with(cx, |view, _| view.picked.len());

    press(cx, "enter");

    view.read_with(cx, |view, _| {
        if view.picked.len() > before {
            *view.picked.last().unwrap()
        } else {
            "none"
        }
    })
}

#[gpui::test]
fn tab_enters_on_the_first_control_and_leaves_in_one_press(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, Axis::Horizontal);

    enter(cx);
    assert_eq!(focused(&view, cx), "a");

    press(cx, "tab");
    cx.update(|window, cx| {
        let after = view.read(cx).after.clone();

        assert!(after.is_focused(window));
    });

    cx.update(|window, cx| window.focus_prev(cx));
    assert_eq!(
        focused(&view, cx),
        "d",
        "Shift+Tab from outside enters on the last control"
    );

    press(cx, "shift-tab");
    cx.update(|window, cx| {
        let before = view.read(cx).before.clone();

        assert!(before.is_focused(window));
    });
}

#[gpui::test]
fn arrows_wrap_skip_disabled_controls_and_home_end_jump(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, Axis::Horizontal);

    enter(cx);
    press(cx, "right");
    assert_eq!(focused(&view, cx), "c");

    press(cx, "right");
    press(cx, "right");
    assert_eq!(focused(&view, cx), "a");

    press(cx, "left");
    assert_eq!(focused(&view, cx), "d");

    press(cx, "home");
    assert_eq!(focused(&view, cx), "a");

    press(cx, "end");
    assert_eq!(focused(&view, cx), "d");

    press(cx, "down");
    assert_eq!(
        focused(&view, cx),
        "d",
        "vertical arrows do nothing in a horizontal toolbar"
    );
}

#[gpui::test]
fn a_vertical_toolbar_moves_with_up_and_down(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, Axis::Vertical);

    enter(cx);
    press(cx, "down");
    assert_eq!(focused(&view, cx), "c");

    press(cx, "right");
    assert_eq!(focused(&view, cx), "c");

    press(cx, "up");
    assert_eq!(focused(&view, cx), "a");
}
