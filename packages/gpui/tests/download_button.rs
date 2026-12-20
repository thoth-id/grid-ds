use gpui::{
    Context, Entity, IntoElement, Render, Task, TestApp, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Density, DownloadButton, DownloadOutcome, Theme};
use std::cell::RefCell;
use std::rc::Rc;
use std::time::Duration;

struct Page {
    outcome: Rc<RefCell<DownloadOutcome>>,
    started: usize,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let outcome = self.outcome.clone();

        div().size_full().child(
            DownloadButton::new("export")
                .filename("export.csv")
                .on_download(move |_, cx| {
                    page.update(cx, |page, _| page.started += 1);

                    let outcome = outcome.borrow().clone();

                    cx.spawn(async move |cx| {
                        cx.background_executor().timer(Duration::from_secs(1)).await;
                        outcome
                    })
                }),
        )
    }
}

fn page(outcome: DownloadOutcome) -> Page {
    Page {
        outcome: Rc::new(RefCell::new(outcome)),
        started: 0,
    }
}

fn open(
    cx: &mut TestAppContext,
    outcome: DownloadOutcome,
) -> (Entity<Page>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (page, cx) = cx.add_window_view(|_, _| page(outcome));

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    (page, cx)
}

fn press_enter(cx: &mut VisualTestContext) {
    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
    });
}

fn started(page: &Entity<Page>, cx: &mut VisualTestContext) -> usize {
    page.read_with(cx, |page, _| page.started)
}

fn pass(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    cx.run_until_parked();
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn a_click_while_it_works_is_ignored_and_it_can_run_again_after_the_check(cx: &mut TestAppContext) {
    let (page, cx) = open(cx, DownloadOutcome::Saved);

    cx.update(|window, cx| window.focus_next(cx));
    press_enter(cx);
    assert_eq!(started(&page, cx), 1);

    pass(cx, 500);
    press_enter(cx);
    assert_eq!(started(&page, cx), 1);

    pass(cx, 600);
    pass(cx, 2000);
    press_enter(cx);

    assert_eq!(started(&page, cx), 2);
}

#[gpui::test]
fn a_failed_download_can_be_retried(cx: &mut TestAppContext) {
    let (page, cx) = open(cx, DownloadOutcome::Failed);

    cx.update(|window, cx| window.focus_next(cx));
    press_enter(cx);
    pass(cx, 1100);
    press_enter(cx);

    assert_eq!(started(&page, cx), 2);
}

#[gpui::test]
fn a_disabled_button_is_not_a_tab_stop(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (_, cx) = cx.add_window_view(|_, _| {
        struct Disabled;

        impl Render for Disabled {
            fn render(
                &mut self,
                _window: &mut Window,
                _cx: &mut Context<Self>,
            ) -> impl IntoElement {
                div().child(DownloadButton::new("export").disabled(true))
            }
        }

        Disabled
    });

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
}

#[gpui::test]
fn auto_start_runs_the_download_once(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    struct Auto {
        started: usize,
    }

    impl Render for Auto {
        fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
            let page = cx.entity();

            div().child(
                DownloadButton::new("export")
                    .auto_start(true)
                    .on_download(move |_, cx| {
                        page.update(cx, |page, _| page.started += 1);
                        Task::ready(DownloadOutcome::Failed)
                    }),
            )
        }
    }

    let (page, cx) = cx.add_window_view(|_, _| Auto { started: 0 });

    cx.run_until_parked();
    pass(cx, 100);

    assert_eq!(page.read_with(cx, |page, _| page.started), 1);
}

fn bytes_app(outcome: DownloadOutcome) -> (TestApp, gpui::TestAppWindow<Page>) {
    let mut app = TestApp::new();

    app.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let mut window = app.open_window(|_, _| page(outcome));

    window.draw();
    window.update(|_, window, cx| window.focus_next(cx));
    window.simulate_event(gpui::KeyDownEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    window.simulate_event(gpui::KeyUpEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
    });
    app.advance_clock(Duration::from_secs(1));
    app.run_until_parked();

    (app, window)
}

#[test]
fn bytes_are_written_where_the_person_chooses() {
    let target = std::env::temp_dir().join("grid-gpui-download-test.csv");
    let _ = std::fs::remove_file(&target);
    let (app, _window) = bytes_app(DownloadOutcome::Bytes(b"id,total\n1,120\n".to_vec()));

    assert!(app.did_prompt_for_new_path());

    let chosen = target.clone();

    app.simulate_new_path_selection(move |_| Some(chosen));
    app.run_until_parked();

    assert_eq!(std::fs::read(&target).unwrap(), b"id,total\n1,120\n");

    let _ = std::fs::remove_file(&target);
}

#[test]
fn closing_the_save_dialog_writes_nothing() {
    let (app, _window) = bytes_app(DownloadOutcome::Bytes(b"x".to_vec()));

    app.simulate_new_path_selection(|_| None);
    app.run_until_parked();

    assert!(!app.did_prompt_for_new_path());
}
