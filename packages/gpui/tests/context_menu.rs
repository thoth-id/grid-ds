use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, MouseButton, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Button, ContextMenu, Density, MenuItem, Theme};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    chosen: Rc<RefCell<Vec<&'static str>>>,
    starts_open: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let item = |label: &'static str| {
            let chosen = self.chosen.clone();

            MenuItem::new(label).on_select(move |_, _| chosen.borrow_mut().push(label))
        };

        let menu = ContextMenu::new("area");
        let menu = if self.starts_open {
            menu.default_position(point(px(20.0), px(20.0)))
        } else {
            menu
        };

        div().size_full().child(
            menu.items([item("Open"), item("Rename").disabled(true), item("Delete")])
                .child(
                    div()
                        .flex()
                        .gap(px(8.0))
                        .size(px(400.0))
                        .child(Button::new("inside", "Inside")),
                ),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (Rc<RefCell<Vec<&'static str>>>, &mut VisualTestContext) {
    open_with(cx, false)
}

fn open_with(
    cx: &mut TestAppContext,
    starts_open: bool,
) -> (Rc<RefCell<Vec<&'static str>>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let chosen = Rc::new(RefCell::new(Vec::new()));
    let (_, cx) = cx.add_window_view({
        let chosen = chosen.clone();
        move |_, _| View {
            chosen,
            starts_open,
        }
    });

    (chosen, cx)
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

fn right_click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_mouse_down(
        point(px(x), px(y)),
        MouseButton::Right,
        Modifiers::default(),
    );
    settle(cx);
}

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

#[gpui::test]
fn right_click_marks_no_row_and_down_then_enter_choose_the_first(cx: &mut TestAppContext) {
    let (chosen, cx) = open(cx);

    right_click(cx, 200.0, 200.0);
    press(cx, "enter");

    assert!(chosen.borrow().is_empty());

    press(cx, "down enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn escape_closes_it_and_focus_returns_to_where_it_was(cx: &mut TestAppContext) {
    let (chosen, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    let before = focused(cx);
    right_click(cx, 200.0, 200.0);
    assert_ne!(focused(cx), before);

    press(cx, "escape");
    press(cx, "enter");

    assert!(chosen.borrow().is_empty());
    assert_eq!(focused(cx), before);
}

#[gpui::test]
fn a_press_outside_closes_it(cx: &mut TestAppContext) {
    let (chosen, cx) = open(cx);

    right_click(cx, 200.0, 200.0);
    cx.simulate_click(point(px(700.0), px(500.0)), Modifiers::default());
    settle(cx);
    press(cx, "down enter");

    assert!(chosen.borrow().is_empty());
}

#[gpui::test]
fn a_press_outside_still_closes_it_after_it_moved(cx: &mut TestAppContext) {
    for starts_open in [false, true] {
        let (chosen, cx) = open_with(cx, starts_open);

        right_click(cx, 200.0, 200.0);
        right_click(cx, 300.0, 300.0);
        cx.simulate_click(point(px(700.0), px(500.0)), Modifiers::default());
        settle(cx);
        press(cx, "down enter");

        assert!(chosen.borrow().is_empty());
    }
}

#[gpui::test]
fn a_right_click_while_open_moves_it_instead_of_closing_it(cx: &mut TestAppContext) {
    let (chosen, cx) = open_with(cx, true);

    right_click(cx, 300.0, 300.0);
    press(cx, "down enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn shift_f10_opens_it_from_the_keyboard_on_the_first_row(cx: &mut TestAppContext) {
    for starts_open in [false, true] {
        let (chosen, cx) = open_with(cx, starts_open);

        cx.update(|window, cx| window.focus_next(cx));
        press(cx, "shift-f10");
        press(cx, "enter");

        assert_eq!(*chosen.borrow(), ["Open"], "starts open: {starts_open}");
    }
}

#[cfg(target_os = "macos")]
#[gpui::test]
fn control_return_opens_it_on_macos(cx: &mut TestAppContext) {
    let (chosen, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "ctrl-enter");
    press(cx, "enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}
