use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, NavigationItem, NavigationLink, NavigationMenu, Theme};
use std::cell::RefCell;
use std::rc::Rc;
use std::time::Duration;

#[derive(Default)]
struct Seen {
    changes: RefCell<Vec<Option<SharedString>>>,
    selected: RefCell<Vec<&'static str>>,
    visited: RefCell<Vec<&'static str>>,
}

struct View {
    seen: Rc<Seen>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let seen = self.seen.clone();
        let select = |name: &'static str| {
            let seen = seen.clone();

            move |_: &mut Window, _: &mut gpui::App| seen.selected.borrow_mut().push(name)
        };
        let visit = |name: &'static str| {
            let seen = seen.clone();

            move |_: &gpui::ClickEvent, _: &mut Window, _: &mut gpui::App| {
                seen.visited.borrow_mut().push(name)
            }
        };
        let changes = seen.clone();

        div().w(px(700.0)).h(px(400.0)).child(
            NavigationMenu::new("site")
                .items([
                    NavigationItem::new("Product").links([
                        NavigationLink::new("Invoicing").on_select(select("invoicing")),
                        NavigationLink::new("Payroll").on_select(select("payroll")),
                    ]),
                    NavigationItem::new("Solutions")
                        .value("solutions")
                        .links([NavigationLink::new("Retail").on_select(select("retail"))]),
                    NavigationItem::new("Pricing")
                        .active(true)
                        .on_click(visit("pricing")),
                    NavigationItem::new("Docs").on_click(visit("docs")),
                ])
                .on_value_change(move |value, _, _| changes.changes.borrow_mut().push(value)),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (Rc<Seen>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let seen = Rc::new(Seen::default());
    let shared = seen.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View { seen: shared });

    settle(cx);

    (seen, cx)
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
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn wait(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    settle(cx);
}

fn changes(seen: &Seen) -> Vec<Option<String>> {
    seen.changes
        .borrow()
        .iter()
        .map(|value| value.as_ref().map(ToString::to_string))
        .collect()
}

fn some(value: &str) -> Option<String> {
    Some(value.to_string())
}

#[gpui::test]
fn down_opens_the_panel_on_its_first_link_and_enter_follows_it(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    assert_eq!(changes(&seen), [some("0")]);

    press(cx, "down");
    press(cx, "enter");
    assert_eq!(*seen.selected.borrow(), ["payroll"]);
    assert_eq!(
        changes(&seen),
        [some("0"), None],
        "following a link closes the panel"
    );
}

#[gpui::test]
fn escape_closes_the_panel_and_returns_to_the_name(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "escape");
    assert_eq!(changes(&seen), [some("0"), None]);

    press(cx, "down");
    assert_eq!(
        changes(&seen),
        [some("0"), None, some("0")],
        "focus came back to Product"
    );
}

#[gpui::test]
fn arrows_move_between_the_names_and_switch_the_open_panel(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(changes(&seen), [some("0")]);

    press(cx, "right");
    assert_eq!(changes(&seen).last(), Some(&some("solutions")));

    press(cx, "right");
    assert_eq!(changes(&seen).last(), Some(&None), "Pricing has no panel");

    press(cx, "left");
    press(cx, "down");
    assert_eq!(changes(&seen).last(), Some(&some("solutions")));
    press(cx, "escape");

    cx.simulate_click(point(px(150.0), px(18.0)), Modifiers::default());
    settle(cx);
    press(cx, "home");
    assert_eq!(
        changes(&seen).last(),
        Some(&some("0")),
        "an open panel follows the focus"
    );
    press(cx, "end");
    assert_eq!(changes(&seen).last(), Some(&None), "Docs has no panel");
}

#[gpui::test]
fn hovering_opens_after_a_short_delay_and_leaving_closes_it_later(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.simulate_mouse_move(point(px(40.0), px(18.0)), None, Modifiers::default());
    wait(cx, 60);
    assert!(changes(&seen).is_empty());

    wait(cx, 60);
    assert_eq!(changes(&seen), [some("0")]);

    cx.simulate_mouse_move(point(px(600.0), px(380.0)), None, Modifiers::default());
    wait(cx, 100);
    assert_eq!(changes(&seen), [some("0")]);

    wait(cx, 100);
    assert_eq!(changes(&seen), [some("0"), None]);
}

#[gpui::test]
fn a_click_keeps_the_panel_open_until_the_next_click(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(changes(&seen), [some("0")]);

    cx.simulate_mouse_move(point(px(600.0), px(380.0)), None, Modifiers::default());
    wait(cx, 400);
    assert_eq!(
        changes(&seen),
        [some("0")],
        "a pinned panel ignores the pointer"
    );

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(changes(&seen), [some("0"), None]);
}

#[gpui::test]
fn a_press_outside_closes_the_panel_and_plain_items_run_their_click(cx: &mut TestAppContext) {
    let (seen, cx) = open(cx);

    cx.simulate_click(point(px(40.0), px(18.0)), Modifiers::default());
    settle(cx);
    cx.simulate_click(point(px(600.0), px(380.0)), Modifiers::default());
    settle(cx);
    assert_eq!(changes(&seen), [some("0"), None]);

    cx.simulate_click(point(px(240.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(*seen.visited.borrow(), ["pricing"]);
}

struct Dynamic {
    links: usize,
    controlled: Option<Option<SharedString>>,
    changes: Rc<RefCell<Vec<Option<SharedString>>>>,
}

impl Render for Dynamic {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let changes = self.changes.clone();
        let links = ["One", "Two", "Three"][..self.links]
            .iter()
            .map(|label| NavigationLink::new(*label));
        let menu = NavigationMenu::new("site")
            .items([NavigationItem::new("Product").links(links)])
            .on_value_change(move |value, _, _| changes.borrow_mut().push(value));
        let menu = match &self.controlled {
            Some(value) => menu.value(value.clone()),
            None => menu,
        };

        div().w(px(700.0)).h(px(400.0)).child(menu)
    }
}

fn open_dynamic(
    cx: &mut TestAppContext,
    links: usize,
    controlled: Option<Option<SharedString>>,
) -> (
    Rc<RefCell<Vec<Option<SharedString>>>>,
    gpui::Entity<Dynamic>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let changes = Rc::new(RefCell::new(Vec::new()));
    let shared = changes.clone();
    let (view, cx) = cx.add_window_view(move |_, _| Dynamic {
        links,
        controlled,
        changes: shared,
    });

    settle(cx);

    (changes, view, cx)
}

#[gpui::test]
fn a_controlled_menu_opened_by_the_keyboard_takes_focus_and_the_arrows_work(
    cx: &mut TestAppContext,
) {
    let (changes, view, cx) = open_dynamic(cx, 3, Some(None));

    cx.update(|window, cx| window.focus_next(cx));
    let name = cx.update(|window, cx| window.focused(cx));
    press(cx, "down");
    assert_eq!(changes.borrow().len(), 1);

    view.update(cx, |view, cx| {
        view.controlled = Some(Some("0".into()));
        cx.notify();
    });
    settle(cx);

    assert_ne!(cx.update(|window, cx| window.focused(cx)), name);

    press(cx, "down");
    press(cx, "escape");

    assert_eq!(
        changes.borrow().len(),
        2,
        "Esc reached the panel, so the arrows did too"
    );
}

#[gpui::test]
fn a_panel_without_links_does_not_panic_on_keys(cx: &mut TestAppContext) {
    let (changes, _, cx) = open_dynamic(cx, 0, None);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    for key in ["down", "up", "home", "end", "enter"] {
        press(cx, key);
    }

    assert!(!changes.borrow().is_empty());
}

#[gpui::test]
fn a_highlight_left_over_from_a_longer_panel_does_not_panic(cx: &mut TestAppContext) {
    let (changes, view, cx) = open_dynamic(cx, 3, None);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "end");
    view.update(cx, |view, cx| {
        view.links = 1;
        cx.notify();
    });
    settle(cx);
    press(cx, "enter");

    assert_eq!(changes.borrow().len(), 2);
}
