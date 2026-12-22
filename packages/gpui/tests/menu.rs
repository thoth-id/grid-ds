use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, MouseButton, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Button, Density, Menu, MenuContext, MenuHandle, MenuItem, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    handle: MenuHandle,
    chosen: Rc<RefCell<Vec<&'static str>>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let item = |label: &'static str| {
            let chosen = self.chosen.clone();

            MenuItem::new(label).on_select(move |_, _| chosen.borrow_mut().push(label))
        };

        div().size_full().child(
            Menu::new("actions")
                .trigger(Button::new("trigger", "Actions"))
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
    let handle = cx.update(MenuHandle::new);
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
    handle: MenuHandle,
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
            Menu::new("actions")
                .trigger(Button::new("trigger", "Actions"))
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
    let handle = cx.update(MenuHandle::new);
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
    first: MenuHandle,
    second: MenuHandle,
}

impl Render for Pair {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .gap(px(8.0))
            .child(
                Menu::new("first")
                    .trigger(Button::new("first-trigger", "First"))
                    .label("First")
                    .handle(&self.first)
                    .items([MenuItem::new("Edit")]),
            )
            .child(
                Menu::new("second")
                    .trigger(Button::new("second-trigger", "Second"))
                    .label("Second")
                    .handle(&self.second)
                    .items([MenuItem::new("Copy")]),
            )
    }
}

fn open_pair(cx: &mut TestAppContext) -> (MenuHandle, MenuHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let first = cx.update(MenuHandle::new);
    let second = cx.update(MenuHandle::new);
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
            Menu::new("actions")
                .trigger(Button::new("trigger", "Actions"))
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

#[gpui::test]
fn a_keyboard_open_marks_the_first_row(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    open_with_keyboard(cx);
    press(cx, "enter");

    assert_eq!(*view.chosen.borrow(), ["Edit"]);
}

struct Area {
    handle: MenuHandle,
    chosen: Rc<RefCell<Vec<&'static str>>>,
}

impl Render for Area {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let item = |label: &'static str| {
            let chosen = self.chosen.clone();

            MenuItem::new(label).on_select(move |_, _| chosen.borrow_mut().push(label))
        };

        div().size_full().child(
            div()
                .id("area")
                .flex()
                .gap(px(8.0))
                .size(px(400.0))
                .menu_context(&self.handle)
                .child(
                    Menu::new("menu")
                        .handle(&self.handle)
                        .items([item("Open"), item("Rename").disabled(true), item("Delete")]),
                )
                .child(Button::new("inside", "Inside")),
        )
    }
}

fn open_area(
    cx: &mut TestAppContext,
) -> (
    MenuHandle,
    Rc<RefCell<Vec<&'static str>>>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(MenuHandle::new);
    let chosen = Rc::new(RefCell::new(Vec::new()));
    let (_, cx) = cx.add_window_view({
        let (handle, chosen) = (handle.clone(), chosen.clone());

        move |_, _| Area { handle, chosen }
    });

    (handle, chosen, cx)
}

fn right_click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_mouse_down(
        point(px(x), px(y)),
        MouseButton::Right,
        Modifiers::default(),
    );
    settle(cx);
}

fn open_at(handle: &MenuHandle, cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.update(|window, cx| handle.open_at(point(px(x), px(y)), window, cx));
    settle(cx);
}

#[gpui::test]
fn right_click_marks_no_row_and_down_then_enter_choose_the_first(cx: &mut TestAppContext) {
    let (_, chosen, cx) = open_area(cx);

    right_click(cx, 200.0, 200.0);
    press(cx, "enter");

    assert!(chosen.borrow().is_empty());

    press(cx, "down enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn the_handle_opens_it_at_a_point(cx: &mut TestAppContext) {
    let (handle, chosen, cx) = open_area(cx);

    open_at(&handle, cx, 200.0, 200.0);
    assert!(cx.update(|_, cx| handle.is_open(cx)));

    cx.simulate_click(point(px(230.0), px(218.0)), Modifiers::default());
    settle(cx);

    assert_eq!(*chosen.borrow(), ["Open"]);
    assert!(!cx.update(|_, cx| handle.is_open(cx)));
}

#[gpui::test]
fn the_handle_closes_it(cx: &mut TestAppContext) {
    let (handle, chosen, cx) = open_area(cx);

    open_at(&handle, cx, 200.0, 200.0);
    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);
    press(cx, "down enter");

    assert!(!cx.update(|_, cx| handle.is_open(cx)));
    assert!(chosen.borrow().is_empty());
}

#[gpui::test]
fn escape_closes_it_and_focus_returns_to_where_it_was(cx: &mut TestAppContext) {
    let (_, chosen, cx) = open_area(cx);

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
    let (_, chosen, cx) = open_area(cx);

    right_click(cx, 200.0, 200.0);
    cx.simulate_click(point(px(700.0), px(500.0)), Modifiers::default());
    settle(cx);
    press(cx, "down enter");

    assert!(chosen.borrow().is_empty());
}

#[gpui::test]
fn a_press_outside_still_closes_it_after_it_moved(cx: &mut TestAppContext) {
    for from_code in [false, true] {
        let (handle, chosen, cx) = open_area(cx);

        if from_code {
            open_at(&handle, cx, 20.0, 20.0);
        } else {
            right_click(cx, 200.0, 200.0);
        }

        right_click(cx, 300.0, 300.0);
        cx.simulate_click(point(px(700.0), px(500.0)), Modifiers::default());
        settle(cx);
        press(cx, "down enter");

        assert!(chosen.borrow().is_empty());
    }
}

#[gpui::test]
fn a_right_click_while_open_moves_it_instead_of_closing_it(cx: &mut TestAppContext) {
    let (handle, chosen, cx) = open_area(cx);

    open_at(&handle, cx, 20.0, 20.0);
    right_click(cx, 300.0, 300.0);
    press(cx, "down enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn shift_f10_opens_it_from_the_keyboard_on_the_first_row(cx: &mut TestAppContext) {
    let (_, chosen, cx) = open_area(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "shift-f10");
    press(cx, "enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn the_menu_key_opens_it_on_the_first_row(cx: &mut TestAppContext) {
    let (_, chosen, cx) = open_area(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "menu");
    press(cx, "enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[cfg(target_os = "macos")]
#[gpui::test]
fn control_return_opens_it_on_macos(cx: &mut TestAppContext) {
    let (_, chosen, cx) = open_area(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "ctrl-enter");
    press(cx, "enter");

    assert_eq!(*chosen.borrow(), ["Open"]);
}

#[gpui::test]
fn a_trigger_menu_opens_at_a_point_and_back_at_its_trigger(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| view.handle.open_at(point(px(200.0), px(200.0)), window, cx));
    settle(cx);
    cx.simulate_click(point(px(230.0), px(218.0)), Modifiers::default());
    settle(cx);
    assert_eq!(*view.chosen.borrow(), ["Edit"]);

    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
    cx.simulate_click(point(px(30.0), px(40.0 + 18.0)), Modifiers::default());
    settle(cx);

    assert_eq!(*view.chosen.borrow(), ["Edit", "Edit"]);
}

#[gpui::test]
fn moving_an_open_menu_does_not_close_and_open_it(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(MenuHandle::new);
    let calls = Rc::new(RefCell::new((0, 0)));
    let (_, cx) = cx.add_window_view({
        let (handle, calls) = (handle.clone(), calls.clone());

        move |_, _| Counted { handle, calls }
    });

    open_at(&handle, cx, 20.0, 20.0);
    open_at(&handle, cx, 200.0, 200.0);
    right_click(cx, 300.0, 300.0);

    assert_eq!(*calls.borrow(), (1, 0));

    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);

    assert_eq!(*calls.borrow(), (1, 1));
}

struct Counted {
    handle: MenuHandle,
    calls: Rc<RefCell<(u32, u32)>>,
}

impl Render for Counted {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (opens, closes) = (self.calls.clone(), self.calls.clone());

        div().size_full().child(
            div()
                .id("area")
                .size(px(400.0))
                .menu_context(&self.handle)
                .child(
                    Menu::new("menu")
                        .handle(&self.handle)
                        .on_open(move |_, _| opens.borrow_mut().0 += 1)
                        .on_close(move |_, _| closes.borrow_mut().1 += 1)
                        .items([MenuItem::new("Open"), MenuItem::new("Delete")]),
                ),
        )
    }
}

#[gpui::test]
fn shift_f10_inside_the_open_menu_does_not_reset_it(cx: &mut TestAppContext) {
    let (handle, chosen, cx) = open_area(cx);

    open_at(&handle, cx, 20.0, 20.0);
    press(cx, "down down");
    press(cx, "shift-f10");
    press(cx, "enter");

    assert_eq!(*chosen.borrow(), ["Delete"]);
}

#[gpui::test]
fn a_right_click_on_a_row_does_not_move_the_menu(cx: &mut TestAppContext) {
    let (handle, chosen, cx) = open_area(cx);

    open_at(&handle, cx, 20.0, 20.0);
    right_click(cx, 30.0, 38.0);
    cx.simulate_click(point(px(25.0), px(30.0)), Modifiers::default());
    settle(cx);

    assert_eq!(*chosen.borrow(), ["Open"]);
}
