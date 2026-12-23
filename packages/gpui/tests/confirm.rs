use gpui::{
    AppContext, Context, IntoElement, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{ActionResult, Appearance, Confirm, ConfirmOptions, Density, OpenHandle, Theme};
use std::cell::{Cell, RefCell};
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
            Confirm::new("delete", "Delete project?", "You cannot undo this.")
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

type Answers = Rc<RefCell<Vec<bool>>>;

fn ask(cx: &mut VisualTestContext, title: &'static str, answers: &Answers) {
    let answers = answers.clone();

    cx.update(|window, cx| {
        let answer = Confirm::ask(ConfirmOptions::new(title, "Really."), window, cx);

        cx.spawn(async move |_| {
            let answer = answer.await;

            answers.borrow_mut().push(answer);
        })
        .detach();
    });
    settle(cx);
}

fn closed(cx: &mut TestAppContext) -> &mut VisualTestContext {
    let (handle, _, cx) = open(cx, false);

    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);

    cx
}

#[gpui::test]
fn ask_answers_from_the_buttons_one_at_a_time(cx: &mut TestAppContext) {
    let cx = closed(cx);
    let answers = Answers::default();

    ask(cx, "First?", &answers);
    ask(cx, "Second?", &answers);
    ask(cx, "Third?", &answers);
    assert!(answers.borrow().is_empty());

    activate(cx);
    assert_eq!(*answers.borrow(), [false]);

    press(cx, "tab");
    activate(cx);
    assert_eq!(*answers.borrow(), [false, true]);

    press(cx, "escape");
    assert_eq!(*answers.borrow(), [false, true, false]);
}

#[gpui::test]
fn ask_answers_after_the_action_ends(cx: &mut TestAppContext) {
    let cx = closed(cx);
    let answers = Answers::default();
    let log = answers.clone();

    cx.update(|window, cx| {
        let options = ConfirmOptions::new("Delete?", "Really.").on_action(|_, cx| {
            ActionResult::Wait(cx.spawn(async move |cx| {
                cx.background_executor()
                    .timer(Duration::from_millis(100))
                    .await;
                Ok(())
            }))
        });
        let answer = Confirm::ask(options, window, cx);

        cx.spawn(async move |_| {
            let answer = answer.await;

            log.borrow_mut().push(answer);
        })
        .detach();
    });
    settle(cx);
    press(cx, "tab");
    activate(cx);
    assert!(answers.borrow().is_empty());

    wait(cx, 150);
    assert_eq!(*answers.borrow(), [true]);
}

#[gpui::test]
fn an_alert_has_one_button_with_the_focus(cx: &mut TestAppContext) {
    let cx = closed(cx);
    let done = Rc::new(Cell::new(false));
    let seen = done.clone();

    cx.update(|window, cx| {
        let alert = Confirm::alert(ConfirmOptions::new("Session expired", ""), window, cx);

        cx.spawn(async move |_| {
            alert.await;
            seen.set(true);
        })
        .detach();
    });
    settle(cx);

    let button = focused(cx);

    assert!(button.is_some());
    press(cx, "tab");
    assert_eq!(focused(cx), button);
    assert!(!done.get());

    activate(cx);
    assert!(done.get());
}

#[gpui::test]
fn focus_goes_back_after_an_answer(cx: &mut TestAppContext) {
    let cx = closed(cx);
    let field = cx.update(|window, cx| {
        let field = cx.focus_handle();

        field.focus(window, cx);
        field
    });

    ask(cx, "First?", &Answers::default());
    assert_ne!(focused(cx), Some(field.clone()));

    press(cx, "escape");
    assert_eq!(focused(cx), Some(field));
}
