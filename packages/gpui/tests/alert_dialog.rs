use gpui::{
    AppContext, Context, IntoElement, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{ActionResult, AlertDialog, Appearance, Density, OpenHandle, Theme};
use std::cell::Cell;
use std::rc::Rc;
use std::time::Duration;

struct View {
    handle: OpenHandle,
    runs: Rc<Cell<usize>>,
    fails: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let runs = self.runs.clone();
        let fails = self.fails;

        div().size_full().child(
            AlertDialog::new("delete", "Delete project?", "You cannot undo this.")
                .handle(&self.handle)
                .destructive(true)
                .on_action(move |_, cx| {
                    runs.set(runs.get() + 1);

                    ActionResult::Wait(cx.spawn(async move |cx| {
                        cx.background_executor()
                            .timer(Duration::from_millis(100))
                            .await;

                        if fails {
                            Err("The server did not answer.".into())
                        } else {
                            Ok(())
                        }
                    }))
                }),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    fails: bool,
) -> (OpenHandle, Rc<Cell<usize>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let runs = Rc::new(Cell::new(0));
    let window = cx.add_window({
        let (handle, runs) = (handle.clone(), runs.clone());
        move |window, cx| {
            let view = cx.new(|_| View {
                handle,
                runs,
                fails,
            });

            Root::new(view, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    (handle, runs, cx)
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

fn activate(cx: &mut VisualTestContext) {
    press(cx, "enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    settle(cx);
}

fn wait(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    settle(cx);
}

fn focused(cx: &mut VisualTestContext) -> Option<gpui::FocusHandle> {
    cx.update(|window, cx| window.focused(cx))
}

fn is_open(handle: &OpenHandle, cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| handle.is_open(cx))
}

#[gpui::test]
fn focus_starts_on_cancel(cx: &mut TestAppContext) {
    let (handle, runs, cx) = open(cx, false);

    activate(cx);

    assert!(!is_open(&handle, cx));
    assert_eq!(runs.get(), 0);
}

#[gpui::test]
fn the_scrim_does_not_close_it_and_escape_does(cx: &mut TestAppContext) {
    let (handle, _, cx) = open(cx, false);

    cx.simulate_click(point(px(4.0), px(4.0)), Modifiers::default());
    settle(cx);
    assert!(is_open(&handle, cx));

    press(cx, "escape");
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn a_running_action_keeps_it_open_until_it_ends(cx: &mut TestAppContext) {
    let (handle, runs, cx) = open(cx, false);

    press(cx, "tab");
    activate(cx);
    assert_eq!(runs.get(), 1);

    press(cx, "escape");
    assert!(is_open(&handle, cx));

    wait(cx, 150);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn a_failed_action_stays_open_and_puts_focus_back_on_cancel(cx: &mut TestAppContext) {
    let (handle, runs, cx) = open(cx, true);

    press(cx, "tab");
    activate(cx);
    wait(cx, 150);
    assert!(is_open(&handle, cx));

    activate(cx);

    assert!(!is_open(&handle, cx));
    assert_eq!(runs.get(), 1);
}

#[gpui::test]
fn tab_and_shift_tab_cycle_between_cancel_and_the_action(cx: &mut TestAppContext) {
    let (_, _, cx) = open(cx, false);
    let cancel = focused(cx);

    press(cx, "tab");
    let action = focused(cx);
    assert_ne!(action, cancel);
    assert!(cx.update(|window, _| window.last_input_was_keyboard()));

    press(cx, "tab");
    assert_eq!(focused(cx), cancel);

    press(cx, "shift-tab");
    assert_eq!(focused(cx), action);
}
