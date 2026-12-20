use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, DropdownMenu, MenuItem, OpenHandle, Theme};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    handle: OpenHandle,
    chosen: Rc<RefCell<Vec<&'static str>>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let item = |label: &'static str| {
            let chosen = self.chosen.clone();

            MenuItem::new(label).on_select(move |_, _| chosen.borrow_mut().push(label))
        };

        div().size_full().child(
            DropdownMenu::new("actions")
                .label("Actions")
                .handle(&self.handle)
                .items([
                    item("Edit"),
                    item("Export").disabled(true),
                    item("Copy link"),
                    MenuItem::separator(),
                    item("Delete"),
                ]),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (View, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let chosen = Rc::new(RefCell::new(Vec::new()));
    let view = View {
        handle: handle.clone(),
        chosen: chosen.clone(),
    };
    let (_, cx) = cx.add_window_view(move |_, _| View { handle, chosen });

    (view, cx)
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

fn open_with_keyboard(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focus_next(cx));
    let trigger = focused(cx);
    press(cx, "enter");

    trigger
}

#[gpui::test]
fn enter_opens_and_arrows_then_enter_choose_a_row(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    let trigger = open_with_keyboard(cx);
    assert!(cx.update(|_, cx| view.handle.is_open(cx)));

    press(cx, "down enter");

    assert_eq!(*view.chosen.borrow(), ["Copy link"]);
    assert!(!cx.update(|_, cx| view.handle.is_open(cx)));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn disabled_rows_are_skipped_in_both_directions(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    open_with_keyboard(cx);
    press(cx, "down down");
    press(cx, "up up enter");

    assert_eq!(*view.chosen.borrow(), ["Edit"]);
}

#[gpui::test]
fn home_end_and_typing_move_the_highlight(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    open_with_keyboard(cx);
    press(cx, "end enter");
    assert_eq!(*view.chosen.borrow(), ["Delete"]);

    open_with_keyboard(cx);
    press(cx, "end home enter");
    assert_eq!(*view.chosen.borrow(), ["Delete", "Edit"]);

    open_with_keyboard(cx);
    press(cx, "c enter");
    assert_eq!(*view.chosen.borrow(), ["Delete", "Edit", "Copy link"]);
}

#[gpui::test]
fn typing_never_lands_on_a_disabled_row(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    open_with_keyboard(cx);
    press(cx, "e x enter");
    assert_eq!(*view.chosen.borrow(), ["Edit"]);
}

#[gpui::test]
fn escape_closes_and_returns_focus_to_the_button(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    let trigger = open_with_keyboard(cx);
    press(cx, "escape");

    assert!(!cx.update(|_, cx| view.handle.is_open(cx)));
    assert!(view.chosen.borrow().is_empty());
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn a_click_opens_with_no_row_marked_and_down_goes_to_the_first(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
    press(cx, "enter");

    assert!(view.chosen.borrow().is_empty());
    assert!(cx.update(|_, cx| view.handle.is_open(cx)));

    press(cx, "down enter");

    assert_eq!(*view.chosen.borrow(), ["Edit"]);
}

#[gpui::test]
fn clicking_the_button_opens_and_clicking_a_row_runs_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert!(cx.update(|_, cx| view.handle.is_open(cx)));

    cx.simulate_click(point(px(30.0), px(40.0 + 18.0)), Modifiers::default());
    settle(cx);

    assert_eq!(*view.chosen.borrow(), ["Edit"]);
    assert!(!cx.update(|_, cx| view.handle.is_open(cx)));
}

struct Shrinking {
    handle: OpenHandle,
    short: bool,
}

impl Render for Shrinking {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let items = if self.short {
            vec![MenuItem::new("Edit")]
        } else {
            vec![
                MenuItem::new("Edit"),
                MenuItem::new("Copy"),
                MenuItem::new("Delete"),
            ]
        };

        div().size_full().child(
            DropdownMenu::new("actions")
                .label("Actions")
                .handle(&self.handle)
                .items(items),
        )
    }
}

#[gpui::test]
fn a_highlight_beyond_a_shorter_list_does_not_panic(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let (view, cx) = cx.add_window_view({
        let handle = handle.clone();

        move |_, _| Shrinking {
            handle,
            short: false,
        }
    });

    open_with_keyboard(cx);
    press(cx, "end");
    view.update(cx, |view, cx| {
        view.short = true;
        cx.notify();
    });
    settle(cx);
    press(cx, "enter");

    assert!(cx.update(|_, cx| handle.is_open(cx)));
}

struct Pair {
    first: OpenHandle,
    second: OpenHandle,
}

impl Render for Pair {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .gap(px(8.0))
            .child(
                DropdownMenu::new("first")
                    .label("First")
                    .handle(&self.first)
                    .items([MenuItem::new("Edit")]),
            )
            .child(
                DropdownMenu::new("second")
                    .label("Second")
                    .handle(&self.second)
                    .items([MenuItem::new("Copy")]),
            )
    }
}

fn open_pair(cx: &mut TestAppContext) -> (OpenHandle, OpenHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let first = cx.update(OpenHandle::new);
    let second = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let first = first.clone();
        let second = second.clone();

        move |_, _| Pair { first, second }
    });
    cx.update(|window, _| window.activate_window());
    settle(cx);

    (first, second, cx)
}

#[gpui::test]
fn moving_focus_to_another_trigger_closes_the_open_menu(cx: &mut TestAppContext) {
    let (first, second, cx) = open_pair(cx);

    cx.update(|window, cx| window.focus_next(cx));
    let first_trigger = focused(cx).expect("first trigger");
    cx.update(|window, cx| window.focus_next(cx));
    let second_trigger = focused(cx).expect("second trigger");

    cx.update(|window, cx| first_trigger.focus(window, cx));
    press(cx, "enter");
    assert!(cx.update(|_, cx| first.is_open(cx)));

    cx.update(|window, cx| second_trigger.focus(window, cx));
    settle(cx);
    press(cx, "enter");

    assert!(cx.update(|_, cx| second.is_open(cx)));
    assert!(!cx.update(|_, cx| first.is_open(cx)));
}

#[gpui::test]
fn closing_on_blur_does_not_take_the_focus_back(cx: &mut TestAppContext) {
    let (first, _, cx) = open_pair(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    assert!(cx.update(|_, cx| first.is_open(cx)));

    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    let moved = focused(cx);

    assert!(!cx.update(|_, cx| first.is_open(cx)));
    assert_eq!(focused(cx), moved);
}

struct Controlled {
    open: bool,
    closes: Rc<RefCell<u32>>,
}

impl Render for Controlled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let closes = self.closes.clone();
        let view = cx.entity();

        div().size_full().child(
            DropdownMenu::new("actions")
                .label("Actions")
                .open(self.open)
                .on_close(move |_, cx| {
                    *closes.borrow_mut() += 1;
                    view.update(cx, |view, cx| {
                        view.open = false;
                        cx.notify();
                    });
                })
                .items([MenuItem::new("Edit")]),
        )
    }
}

#[gpui::test]
fn a_controlled_menu_reports_one_close_when_escape_closes_it(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let closes = Rc::new(RefCell::new(0));
    let (view, cx) = cx.add_window_view({
        let closes = closes.clone();

        move |_, _| Controlled {
            open: false,
            closes,
        }
    });
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    view.update(cx, |view, cx| {
        view.open = true;
        cx.notify();
    });
    settle(cx);
    press(cx, "escape");
    settle(cx);

    assert_eq!(*closes.borrow(), 1);
    assert!(!view.read_with(cx, |view, _| view.open));
}
