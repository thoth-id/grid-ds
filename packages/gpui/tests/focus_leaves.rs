use gpui::{
    Context, FocusHandle, IntoElement, Modifiers, MouseButton, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, Button, Density, Dialog, DialogContent, DialogHeader, DialogTitle,
    InputOption, InputSelect, Menu, MenuContext, MenuHandle, MenuItem, Menubar, MenubarMenu, NavigationItem, NavigationLink,
    NavigationMenu, OpenHandle, Popover, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Clone, Copy)]
enum Kind {
    ContextMenu,
    Menubar,
    Navigation,
    Popover,
    Select,
}

#[derive(Default)]
struct Seen {
    chosen: RefCell<Vec<&'static str>>,
    value: RefCell<Option<SharedString>>,
}

struct View {
    kind: Kind,
    handle: OpenHandle,
    menu: MenuHandle,
    other: FocusHandle,
    seen: Rc<Seen>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let seen = self.seen.clone();
        let item = |label: &'static str| {
            let seen = seen.clone();

            MenuItem::new(label).on_select(move |_, _| seen.chosen.borrow_mut().push(label))
        };
        let changed = {
            let seen = seen.clone();

            move |value: Option<SharedString>, _: &mut Window, _: &mut gpui::App| {
                *seen.value.borrow_mut() = value
            }
        };
        let layer = match self.kind {
            Kind::ContextMenu => div()
                .id("area")
                .size(px(400.0))
                .menu_context(&self.menu)
                .child(
                    Menu::new("menu")
                        .handle(&self.menu)
                        .items([item("Open"), item("Delete")]),
                )
                .into_any_element(),
            Kind::Menubar => Menubar::new("bar")
                .menu(MenubarMenu::new("File").value("file").items([item("New")]))
                .menu(MenubarMenu::new("Edit").value("edit").items([item("Undo")]))
                .on_value_change(changed)
                .into_any_element(),
            Kind::Navigation => div()
                .w(px(700.0))
                .child(
                    NavigationMenu::new("site")
                        .items([NavigationItem::new("Product")
                            .links([NavigationLink::new("Invoicing")])])
                        .on_value_change(changed),
                )
                .into_any_element(),
            Kind::Popover => Popover::new("share").trigger(Button::new("trigger", "Share"))
                .handle(&self.handle)
                .child(Button::new("inside", "Copy"))
                .into_any_element(),
            Kind::Select => InputSelect::new(
                "plan",
                [
                    InputOption::new("free", "Free"),
                    InputOption::new("pro", "Pro"),
                ],
            )
            .handle(&self.handle)
            .into_any_element(),
        };

        div().size_full().child(layer).child(
            div()
                .id("other")
                .absolute()
                .top(px(500.0))
                .left(px(600.0))
                .size(px(40.0))
                .track_focus(&self.other.clone().tab_stop(true)),
        )
    }
}

fn open(
    kind: Kind,
    cx: &mut TestAppContext,
) -> (Rc<Seen>, OpenHandle, FocusHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let menu = cx.update(MenuHandle::new);
    let other = cx.update(|cx| cx.focus_handle());
    let seen = Rc::new(Seen::default());
    let (_, cx) = cx.add_window_view({
        let (handle, other, seen) = (handle.clone(), other.clone(), seen.clone());

        move |_, _| View {
            kind,
            handle,
            menu,
            other,
            seen,
        }
    });
    cx.update(|window, _| window.activate_window());
    settle(cx);

    (seen, handle, other, cx)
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

fn move_focus_to(other: &FocusHandle, cx: &mut VisualTestContext) {
    cx.update(|window, cx| other.focus(window, cx));
    settle(cx);
}

#[gpui::test]
fn a_context_menu_closes_when_focus_moves_elsewhere_and_keeps_it_there(cx: &mut TestAppContext) {
    let (seen, _, other, cx) = open(Kind::ContextMenu, cx);

    cx.simulate_mouse_down(
        point(px(100.0), px(100.0)),
        MouseButton::Right,
        Modifiers::default(),
    );
    settle(cx);
    move_focus_to(&other, cx);

    assert_eq!(focused(cx), Some(other));

    cx.simulate_click(point(px(110.0), px(115.0)), Modifiers::default());
    settle(cx);

    assert!(seen.chosen.borrow().is_empty(), "no row was left to click");
}

#[gpui::test]
fn a_menubar_menu_closes_when_focus_moves_elsewhere_and_keeps_it_there(cx: &mut TestAppContext) {
    let (seen, _, other, cx) = open(Kind::Menubar, cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    assert_eq!(seen.value.borrow().as_deref(), Some("file"));

    move_focus_to(&other, cx);

    assert_eq!(*seen.value.borrow(), None);
    assert_eq!(focused(cx), Some(other));
}

#[gpui::test]
fn a_menubar_menu_still_switches_with_the_arrows(cx: &mut TestAppContext) {
    let (seen, _, _, cx) = open(Kind::Menubar, cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "right");

    assert_eq!(seen.value.borrow().as_deref(), Some("edit"));
}

#[gpui::test]
fn a_navigation_panel_closes_when_focus_moves_elsewhere_and_keeps_it_there(
    cx: &mut TestAppContext,
) {
    let (seen, _, other, cx) = open(Kind::Navigation, cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    assert_eq!(seen.value.borrow().as_deref(), Some("0"));

    move_focus_to(&other, cx);

    assert_eq!(*seen.value.borrow(), None);
    assert_eq!(focused(cx), Some(other));
}

#[gpui::test]
fn a_popover_closes_when_focus_moves_elsewhere_and_keeps_it_there(cx: &mut TestAppContext) {
    let (_, handle, other, cx) = open(Kind::Popover, cx);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(cx.update(|_, cx| handle.is_open(cx)));

    move_focus_to(&other, cx);

    assert!(!cx.update(|_, cx| handle.is_open(cx)));
    assert_eq!(focused(cx), Some(other));
}

#[gpui::test]
fn a_select_list_closes_when_focus_moves_elsewhere_and_keeps_it_there(cx: &mut TestAppContext) {
    let (_, handle, other, cx) = open(Kind::Select, cx);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(cx.update(|_, cx| handle.is_open(cx)));

    move_focus_to(&other, cx);

    assert!(!cx.update(|_, cx| handle.is_open(cx)));
    assert_eq!(focused(cx), Some(other));
}

#[gpui::test]
fn a_select_list_closes_on_escape_and_on_a_press_outside(cx: &mut TestAppContext) {
    let (_, handle, _, cx) = open(Kind::Select, cx);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    press(cx, "escape");
    assert!(!cx.update(|_, cx| handle.is_open(cx)));

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    cx.simulate_click(point(px(700.0), px(600.0)), Modifiers::default());
    settle(cx);
    assert!(!cx.update(|_, cx| handle.is_open(cx)));
}

struct Nested {
    popover: OpenHandle,
    dialog: OpenHandle,
}

impl Render for Nested {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Popover::new("share").trigger(Button::new("trigger", "Share"))
                .handle(&self.popover)
                .child(
                    Dialog::new("confirm")
                        .handle(&self.dialog)
                        .label("Confirm")
                        .trigger(Button::new("ask", "Ask"))
                        .child(DialogHeader::new().child(DialogTitle::new("Confirm")))
                        .child(DialogContent::new().child(Button::new("ok", "Ok"))),
                ),
        )
    }
}

#[gpui::test]
fn a_dialog_opened_from_a_popover_leaves_it_open_and_escape_closes_only_the_dialog(
    cx: &mut TestAppContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (popover, dialog) = cx.update(|cx| (OpenHandle::new(cx), OpenHandle::new(cx)));
    let window = cx.add_window({
        let (popover, dialog) = (popover.clone(), dialog.clone());

        move |window, cx| {
            let view = cx.new(|_| Nested { popover, dialog });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();
    cx.update(|window, _| window.activate_window());
    settle(cx);

    cx.update(|window, cx| popover.open(window, cx));
    settle(cx);
    cx.update(|window, cx| dialog.open(window, cx));
    settle(cx);

    assert!(cx.update(|_, cx| dialog.is_open(cx)));
    assert!(
        cx.update(|_, cx| popover.is_open(cx)),
        "the popover stays under the dialog"
    );

    press(cx, "escape");

    assert!(!cx.update(|_, cx| dialog.is_open(cx)));
    assert!(
        cx.update(|_, cx| popover.is_open(cx)),
        "Esc closed only the dialog"
    );
}

struct Controlled {
    open: bool,
    closes: Rc<RefCell<u32>>,
    other: FocusHandle,
    keep_open: bool,
    select: bool,
}

impl Render for Controlled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (closes, view, keep_open) = (self.closes.clone(), cx.entity(), self.keep_open);
        let on_close = move |_: &mut Window, cx: &mut gpui::App| {
            *closes.borrow_mut() += 1;

            if !keep_open {
                view.update(cx, |view, cx| {
                    view.open = false;
                    cx.notify();
                });
            }
        };
        let layer = if self.select {
            InputSelect::new(
                "plan",
                [
                    InputOption::new("free", "Free"),
                    InputOption::new("pro", "Pro"),
                ],
            )
            .open(self.open)
            .on_close(on_close)
            .into_any_element()
        } else {
            Popover::new("share").trigger(Button::new("trigger", "Share"))
                .open(self.open)
                .on_close(on_close)
                .child(Button::new("inside", "Copy"))
                .into_any_element()
        };

        div().size_full().child(layer).child(
            div()
                .id("other")
                .absolute()
                .top(px(500.0))
                .left(px(600.0))
                .size(px(40.0))
                .track_focus(&self.other.clone().tab_stop(true)),
        )
    }
}

fn controlled(
    select: bool,
    keep_open: bool,
    cx: &mut TestAppContext,
) -> (
    gpui::Entity<Controlled>,
    Rc<RefCell<u32>>,
    FocusHandle,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let other = cx.update(|cx| cx.focus_handle());
    let closes = Rc::new(RefCell::new(0));
    let (view, cx) = cx.add_window_view({
        let (other, closes) = (other.clone(), closes.clone());

        move |_, _| Controlled {
            open: false,
            closes,
            other,
            keep_open,
            select,
        }
    });
    cx.update(|window, _| window.activate_window());
    settle(cx);

    (view, closes, other, cx)
}

fn set_open(view: &gpui::Entity<Controlled>, open: bool, cx: &mut VisualTestContext) {
    view.update(cx, |view, cx| {
        view.open = open;
        cx.notify();
    });
    settle(cx);
}

#[gpui::test]
fn closing_from_the_app_does_not_pull_focus_back_when_it_was_elsewhere(cx: &mut TestAppContext) {
    let (view, _, other, cx) = controlled(false, true, cx);

    cx.update(|window, cx| window.focus_next(cx));
    set_open(&view, true, cx);
    move_focus_to(&other, cx);
    set_open(&view, false, cx);

    assert_eq!(focused(cx), Some(other));
}

#[gpui::test]
fn closing_from_the_app_gives_focus_back_when_it_was_inside(cx: &mut TestAppContext) {
    let (view, _, _, cx) = controlled(false, false, cx);

    cx.update(|window, cx| window.focus_next(cx));
    let trigger = focused(cx);
    set_open(&view, true, cx);
    assert_ne!(focused(cx), trigger);
    set_open(&view, false, cx);

    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn a_controlled_popover_reports_one_close_for_one_escape(cx: &mut TestAppContext) {
    let (view, closes, _, cx) = controlled(false, true, cx);

    cx.update(|window, cx| window.focus_next(cx));
    set_open(&view, true, cx);
    press(cx, "escape");

    assert_eq!(*closes.borrow(), 1);
}

#[gpui::test]
fn a_controlled_select_reports_one_close_for_one_escape(cx: &mut TestAppContext) {
    let (view, closes, _, cx) = controlled(true, true, cx);

    cx.update(|window, cx| window.focus_next(cx));
    set_open(&view, true, cx);
    press(cx, "escape");

    assert_eq!(*closes.borrow(), 1);
}
