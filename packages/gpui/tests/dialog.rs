use gpui::{
    AppContext, Context, FocusHandle, IntoElement, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    Render, TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, Button, Density, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, OpenHandle, Theme, close_dialog,
};
use std::{cell::Cell, rc::Rc};

struct View {
    locked: bool,
    handle: OpenHandle,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Dialog::new("delete")
                .dismissible(!self.locked)
                .handle(&self.handle)
                .label("Delete project?")
                .trigger(Button::new("trigger", "Delete"))
                .child(DialogHeader::new().child(DialogTitle::new("Delete project?")))
                .child(DialogContent::new().child(DialogDescription::new("You cannot undo this.")))
                .child(
                    DialogFooter::new()
                        .child(
                            Button::new("cancel", "Cancel")
                                .on_click(|_, window, cx| close_dialog(window, cx)),
                        )
                        .child(Button::new("confirm", "Confirm")),
                ),
        )
    }
}

fn open(cx: &mut TestAppContext, locked: bool) -> (OpenHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let window = cx.add_window({
        let handle = handle.clone();
        move |window, cx| {
            let view = cx.new(|_| View { locked, handle });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    (handle, cx)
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

fn is_open(handle: &OpenHandle, cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| handle.is_open(cx))
}

fn focused(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

fn open_from_the_trigger(cx: &mut VisualTestContext) -> Option<FocusHandle> {
    cx.update(|window, cx| window.focus_next(cx));
    let trigger = focused(cx);
    press(cx, "enter");

    trigger
}

#[gpui::test]
fn enter_on_the_trigger_opens_it_and_escape_closes_it_and_returns_focus(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx, false);

    let trigger = open_from_the_trigger(cx);
    assert!(is_open(&handle, cx));
    assert_ne!(focused(cx), trigger);

    press(cx, "escape");

    assert!(!is_open(&handle, cx));
    assert_eq!(focused(cx), trigger);
}

#[gpui::test]
fn a_click_on_the_scrim_closes_it_but_a_click_inside_does_not(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx, false);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    let center = cx.update(|window, _| window.viewport_size() / 2.0);

    cx.simulate_click(point(center.width, center.height), Modifiers::default());
    settle(cx);
    assert!(is_open(&handle, cx));

    cx.simulate_click(point(px(4.0), px(4.0)), Modifiers::default());
    settle(cx);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn a_dialog_that_is_not_dismissible_ignores_the_scrim_and_escape(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx, true);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    cx.simulate_click(point(px(4.0), px(4.0)), Modifiers::default());
    settle(cx);
    assert!(is_open(&handle, cx));

    press(cx, "escape");
    assert!(is_open(&handle, cx));

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "escape");
    assert!(is_open(&handle, cx));
}

#[gpui::test]
fn a_dialog_that_is_not_dismissible_closes_from_its_footer_and_its_handle(
    cx: &mut TestAppContext,
) {
    let (handle, cx) = open(cx, true);

    open_from_the_trigger(cx);
    press(cx, "tab");
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);
    assert!(!is_open(&handle, cx));

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn the_close_button_does_nothing_when_it_is_not_dismissible(
    cx: &mut TestAppContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let window = cx.add_window({
        let handle = handle.clone();

        move |window, cx| Root::new(cx.new(|_| Forced { handle }), window, cx)
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);

    assert!(is_open(&handle, cx));
}

struct Forced {
    handle: OpenHandle,
}

impl Render for Forced {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Dialog::new("forced")
                .dismissible(false)
                .show_close(true)
                .handle(&self.handle)
                .label("Forced")
                .child(DialogContent::new().child(DialogDescription::new("Close button only"))),
        )
    }
}

#[gpui::test]
fn a_footer_button_can_close_it_with_close_dialog(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx, false);

    open_from_the_trigger(cx);
    press(cx, "tab");
    press(cx, "tab");
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);

    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn tab_stays_inside_the_dialog(cx: &mut TestAppContext) {
    let (handle, cx) = open(cx, false);

    let trigger = open_from_the_trigger(cx);

    for _ in 0..6 {
        press(cx, "tab");
        assert!(is_open(&handle, cx));
        assert_ne!(focused(cx), trigger);
    }
}

struct Variant {
    footer: bool,
    field: bool,
    disabled_trigger: bool,
    handle: OpenHandle,
    confirmed: std::rc::Rc<std::cell::Cell<usize>>,
}

impl Render for Variant {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let confirmed = self.confirmed.clone();

        div().size_full().child(
            Dialog::new("variant")
                .handle(&self.handle)
                .trigger(Button::new("trigger", "Open").disabled(self.disabled_trigger))
                .child(DialogHeader::new().child(DialogTitle::new("Title")))
                .child(DialogContent::new().when(self.field, |content| {
                    content.child(Button::new("field", "Field").on_click({
                        let confirmed = confirmed.clone();

                        move |_, _, _| confirmed.set(confirmed.get() + 100)
                    }))
                }))
                .when(self.footer, |dialog| {
                    dialog.child(
                        DialogFooter::new().child(
                            Button::new("ok", "Ok")
                                .on_click(move |_, _, _| confirmed.set(confirmed.get() + 1)),
                        ),
                    )
                }),
        )
    }
}

fn variant(
    cx: &mut TestAppContext,
    footer: bool,
    field: bool,
    disabled_trigger: bool,
) -> (
    OpenHandle,
    std::rc::Rc<std::cell::Cell<usize>>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let confirmed = std::rc::Rc::new(std::cell::Cell::new(0));
    let window = cx.add_window({
        let (handle, confirmed) = (handle.clone(), confirmed.clone());

        move |window, cx| {
            let view = cx.new(|_| Variant {
                footer,
                field,
                disabled_trigger,
                handle,
                confirmed,
            });

            Root::new(view, window, cx)
        }
    });

    (
        handle,
        confirmed,
        VisualTestContext::from_window(window.into(), cx).into_mut(),
    )
}

fn enter(cx: &mut VisualTestContext) {
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);
}

#[gpui::test]
fn focus_starts_on_the_first_footer_button_and_never_on_the_close_button(cx: &mut TestAppContext) {
    let (handle, confirmed, cx) = variant(cx, true, false, false);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    enter(cx);

    assert_eq!(confirmed.get(), 1);
    assert!(is_open(&handle, cx));
}

#[gpui::test]
fn focus_starts_on_the_first_control_in_the_content_before_the_footer(cx: &mut TestAppContext) {
    let (handle, confirmed, cx) = variant(cx, true, true, false);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    enter(cx);

    assert_eq!(confirmed.get(), 100);
}

#[gpui::test]
fn with_nothing_to_focus_the_panel_is_focused_and_enter_does_not_close_it(cx: &mut TestAppContext) {
    let (handle, _, cx) = variant(cx, false, false, false);

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    enter(cx);

    assert!(is_open(&handle, cx));
}

#[gpui::test]
fn a_disabled_trigger_does_not_open_it_by_mouse_or_keyboard(cx: &mut TestAppContext) {
    let (handle, _, cx) = variant(cx, true, false, true);

    cx.update(|_, _| ());
    settle(cx);
    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert!(!is_open(&handle, cx));

    cx.update(|window, cx| window.focus_next(cx));
    enter(cx);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn an_enabled_trigger_opens_on_click(cx: &mut TestAppContext) {
    let (handle, _, cx) = variant(cx, true, false, false);

    settle(cx);
    cx.simulate_click(point(px(20.0), px(18.0)), Modifiers::default());
    settle(cx);

    assert!(is_open(&handle, cx));
}

struct OpenAtStart;

impl Render for OpenAtStart {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Dialog::new("start")
                .default_open(true)
                .label("Delete project?")
                .child(DialogHeader::new().child(DialogTitle::new("Delete project?")))
                .child(DialogFooter::new().child(Button::new("cancel", "Cancel"))),
        )
    }
}

#[gpui::test]
fn a_dialog_open_by_default_takes_focus_like_one_that_was_opened(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let window = cx.add_window(|window, cx| Root::new(cx.new(|_| OpenAtStart), window, cx));
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    settle(cx);
    assert!(focused(cx).is_some());

    press(cx, "escape");
    cx.update(|window, cx| {
        assert!(
            window.focused(cx).is_none(),
            "escape closed the layer that held the focus"
        );
    });
}

struct Listening {
    keys: Rc<Cell<usize>>,
    ring: Rc<Cell<bool>>,
}

impl Render for Listening {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        self.ring.set(grid_gpui::keyboard_focus(window, cx));
        let keys = self.keys.clone();
        div()
            .size_full()
            .on_key_down(move |_, _, _| keys.set(keys.get() + 1))
            .child(Button::new("plain", "Plain"))
    }
}

#[gpui::test]
fn the_focus_ring_shows_until_the_first_mouse_press_without_sending_keys(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let keys = Rc::new(Cell::new(0));
    let ring = Rc::new(Cell::new(false));
    let view = (keys.clone(), ring.clone());
    let window = cx.add_window(move |window, cx| {
        let (keys, ring) = view;
        Root::new(cx.new(|_| Listening { keys, ring }), window, cx)
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    settle(cx);
    assert!(ring.get(), "the ring shows at start");
    assert_eq!(keys.get(), 0, "no key event reaches the app at start");

    cx.simulate_mouse_move(point(px(5.0), px(5.0)), None, Modifiers::default());
    settle(cx);
    assert!(ring.get(), "a mouse move keeps it, like :focus-visible");

    cx.simulate_mouse_down(
        point(px(5.0), px(5.0)),
        MouseButton::Left,
        Modifiers::default(),
    );
    settle(cx);
    assert!(!ring.get(), "a mouse press hides it");
    assert_eq!(keys.get(), 0);

    press(cx, "tab");
    assert!(ring.get(), "a key press brings it back");
}

struct Probe {
    ring: Rc<Cell<bool>>,
}

impl Render for Probe {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        self.ring.set(
            grid_gpui::keyboard_focus(window, cx)
                && window
                    .focused(cx)
                    .is_some_and(|focus| focus.contains_focused(window, cx)),
        );
        div().size_full().child(
            Dialog::new("probe")
                .label("Delete project?")
                .trigger(Button::new("trigger", "Delete"))
                .child(DialogHeader::new().child(DialogTitle::new("Delete project?")))
                .child(
                    DialogFooter::new()
                        .child(
                            Button::new("cancel", "Cancel")
                                .on_click(|_, window, cx| close_dialog(window, cx)),
                        )
                        .child(Button::new("confirm", "Confirm")),
                ),
        )
    }
}

#[gpui::test]
fn the_initial_focus_shows_its_ring_after_a_click_each_time_until_a_mouse_press(
    cx: &mut TestAppContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let ring = Rc::new(Cell::new(false));
    let window = cx.add_window({
        let ring = ring.clone();

        move |window, cx| Root::new(cx.new(|_| Probe { ring }), window, cx)
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();
    let trigger = point(px(20.0), px(18.0));

    settle(cx);

    for round in 0..2 {
        cx.simulate_click(trigger, Modifiers::default());
        settle(cx);
        assert!(
            focused(cx).is_some(),
            "round {round}: focus moved into the dialog"
        );
        assert!(
            ring.get(),
            "round {round}: the initial button shows the ring after a click"
        );

        cx.simulate_mouse_down(
            point(px(5.0), px(5.0)),
            MouseButton::Left,
            Modifiers::default(),
        );
        settle(cx);
        assert!(!ring.get(), "round {round}: a mouse press clears it");

        press(cx, "escape");
    }
}
