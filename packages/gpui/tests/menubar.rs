use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, Render, SharedString, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, MenuItem, Menubar, MenubarMenu, Theme};
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
struct Log {
    chosen: Vec<&'static str>,
    values: Vec<Option<SharedString>>,
}

struct View {
    log: Rc<RefCell<Log>>,
    starts_open: bool,
    controlled: Option<Option<SharedString>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let item = |label: &'static str| {
            let log = self.log.clone();

            MenuItem::new(label).on_select(move |_, _| log.borrow_mut().chosen.push(label))
        };
        let log = self.log.clone();
        let bar = Menubar::new("bar")
            .menu(
                MenubarMenu::new("File")
                    .value("file")
                    .items([item("New"), item("Open")]),
            )
            .menu(MenubarMenu::new("Edit").value("edit").items([
                item("Undo"),
                item("Redo").disabled(true),
                item("Cut"),
            ]))
            .menu(
                MenubarMenu::new("Help")
                    .value("help")
                    .items([item("About")]),
            )
            .on_value_change(move |value, _, _| log.borrow_mut().values.push(value));
        let bar = if self.starts_open {
            bar.default_value("help")
        } else {
            bar
        };
        let bar = match &self.controlled {
            Some(value) => bar.value(value.clone()),
            None => bar,
        };

        div().size_full().child(bar)
    }
}

fn open(
    cx: &mut TestAppContext,
    controlled: Option<Option<SharedString>>,
    starts_open: bool,
) -> (Rc<RefCell<Log>>, gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let log = Rc::new(RefCell::new(Log::default()));
    let (view, cx) = cx.add_window_view({
        let log = log.clone();
        move |_, _| View {
            log,
            starts_open,
            controlled,
        }
    });

    (log, view, cx)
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

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_click(point(px(x), px(y)), Modifiers::default());
    settle(cx);
}

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

fn values(log: &Rc<RefCell<Log>>) -> Vec<Option<String>> {
    log.borrow()
        .values
        .iter()
        .map(|value| value.as_ref().map(|value| value.to_string()))
        .collect()
}

#[gpui::test]
fn clicking_a_name_opens_its_menu_and_clicking_it_again_closes_it(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    click(cx, 20.0, 18.0);
    click(cx, 20.0, 18.0);

    assert_eq!(values(&log), [Some("file".to_string()), None]);
}

#[gpui::test]
fn left_and_right_switch_between_open_menus_and_enter_runs_a_row(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    click(cx, 20.0, 18.0);
    press(cx, "right");
    press(cx, "down enter");

    assert_eq!(log.borrow().chosen, ["Cut"]);
    assert_eq!(
        values(&log),
        [Some("file".to_string()), Some("edit".to_string()), None]
    );
}

#[gpui::test]
fn arrows_wrap_around_the_names(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    click(cx, 20.0, 18.0);
    press(cx, "left");
    press(cx, "enter");

    assert_eq!(log.borrow().chosen, ["About"]);
}

#[gpui::test]
fn escape_closes_the_menu_and_returns_focus_to_its_name(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    click(cx, 20.0, 18.0);
    let inside = focused(cx);
    press(cx, "escape");

    assert_eq!(values(&log), [Some("file".to_string()), None]);
    assert_ne!(focused(cx), inside);
    assert!(focused(cx).is_some());
}

#[gpui::test]
fn only_the_first_name_is_in_the_tab_order_and_down_opens_it(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down enter");

    assert_eq!(log.borrow().chosen, ["New"]);
}

#[gpui::test]
fn pointing_at_another_name_switches_while_a_menu_is_open(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, false);

    click(cx, 20.0, 18.0);
    cx.simulate_mouse_move(point(px(90.0), px(18.0)), None, Modifiers::default());
    settle(cx);

    assert_eq!(
        values(&log),
        [Some("file".to_string()), Some("edit".to_string())]
    );
}

#[gpui::test]
fn a_controlled_bar_only_reports(cx: &mut TestAppContext) {
    let (log, view, cx) = open(cx, Some(None), false);

    click(cx, 20.0, 18.0);
    assert_eq!(values(&log), [Some("file".to_string())]);

    press(cx, "enter");
    assert!(log.borrow().chosen.is_empty());

    view.update(cx, |view, cx| {
        view.controlled = Some(Some("file".into()));
        cx.notify();
    });
    settle(cx);
    cx.simulate_click(point(px(700.0), px(500.0)), Modifiers::default());
    settle(cx);

    assert_eq!(
        values(&log),
        [Some("file".to_string()), Some("file".to_string()), None]
    );
}

#[gpui::test]
fn a_menu_that_starts_open_reports_its_name(cx: &mut TestAppContext) {
    let (log, _, cx) = open(cx, None, true);

    click(cx, 20.0, 18.0);

    assert_eq!(values(&log), [Some("file".to_string())]);
}

#[gpui::test]
fn a_controlled_bar_opened_by_the_keyboard_takes_focus_and_the_arrows_work(
    cx: &mut TestAppContext,
) {
    let (log, view, cx) = open(cx, Some(None), false);

    cx.update(|window, cx| window.focus_next(cx));
    let name = focused(cx);
    press(cx, "down");
    assert_eq!(values(&log), [Some("file".to_string())]);

    view.update(cx, |view, cx| {
        view.controlled = Some(Some("file".into()));
        cx.notify();
    });
    settle(cx);

    assert_ne!(focused(cx), name);

    press(cx, "down enter");

    assert_eq!(log.borrow().chosen, ["Open"]);
}
