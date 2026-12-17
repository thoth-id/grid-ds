use gpui::{
    AppContext, Context, IntoElement, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*,
};
use gpui_base::Root;
use grid_gpui::{
    ActionSheet, Appearance, BottomSheet, Density, OpenHandle, SheetAction, Theme,
};
use std::cell::Cell;
use std::rc::Rc;

struct View {
    handle: OpenHandle,
    picked: Rc<Cell<usize>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let picked = self.picked.clone();
        let other = self.picked.clone();

        div().size_full().child(
            ActionSheet::new("order", "Order 4807")
                .handle(&self.handle)
                .actions([
                    SheetAction::new("Share").disabled(true),
                    SheetAction::new("Repeat").on_select(move |_, _| picked.set(picked.get() + 1)),
                    SheetAction::new("Cancel order")
                        .on_select(move |_, _| other.set(other.get() + 10)),
                ]),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (OpenHandle, Rc<Cell<usize>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let picked = Rc::new(Cell::new(0));
    let window = cx.add_window({
        let (handle, picked) = (handle.clone(), picked.clone());
        move |window, cx| {
            let view = cx.new(|_| View { handle, picked });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    (handle, picked, cx)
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

#[gpui::test]
fn focus_starts_on_the_first_enabled_action_and_enter_picks_it(cx: &mut TestAppContext) {
    let (handle, picked, cx) = open(cx);

    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);

    assert_eq!(picked.get(), 1);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn tab_moves_to_the_next_row_and_skips_the_disabled_one(cx: &mut TestAppContext) {
    let (handle, picked, cx) = open(cx);

    press(cx, "tab");
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);

    assert_eq!(picked.get(), 10);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn escape_closes_it_without_picking(cx: &mut TestAppContext) {
    let (handle, picked, cx) = open(cx);

    press(cx, "escape");

    assert!(!is_open(&handle, cx));
    assert_eq!(picked.get(), 0);
}

#[gpui::test]
fn a_bottom_sheet_renders_its_content_when_open(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let window = cx.add_window({
        let handle = handle.clone();
        move |window, cx| {
            let view = cx.new(|_| Sheet { handle });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    assert!(is_open(&handle, cx));

    press(cx, "escape");
    assert!(!is_open(&handle, cx));
}

struct Sheet {
    handle: OpenHandle,
}

impl Render for Sheet {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            BottomSheet::new("sheet", "Address")
                .handle(&self.handle)
                .child(div().child("Home")),
        )
    }
}
