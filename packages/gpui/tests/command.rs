use gpui::{
    AppContext, Context, IntoElement, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, Command, CommandDialog, CommandGroup, CommandItem, Density, OpenHandle, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;

type Log = Rc<RefCell<Vec<&'static str>>>;

fn command(log: &Log) -> Command {
    let pick = |name: &'static str| {
        let log = log.clone();

        move |_: &mut Window, _: &mut gpui::App| log.borrow_mut().push(name)
    };

    Command::new("command").groups([
        CommandGroup::new("Pages").items([
            CommandItem::new("Dashboard").on_select(pick("dashboard")),
            CommandItem::new("Projects").on_select(pick("projects")),
            CommandItem::new("Reports")
                .disabled(true)
                .on_select(pick("reports")),
        ]),
        CommandGroup::new("Actions").items([CommandItem::new("Configurações")
            .keywords("preferences")
            .on_select(pick("settings"))]),
    ])
}

struct Inline {
    log: Log,
}

impl Render for Inline {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(command(&self.log))
    }
}

struct Palette {
    handle: OpenHandle,
    log: Log,
}

impl Render for Palette {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            CommandDialog::new("palette", command(&self.log))
                .handle(&self.handle)
                .hotkey("k"),
        )
    }
}

fn start<V: Render + 'static>(
    cx: &mut TestAppContext,
    build: impl FnOnce(&mut Context<V>) -> V + 'static,
) -> &mut VisualTestContext {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let window = cx.add_window(|window, cx| {
        let view = cx.new(build);

        Root::new(view, window, cx)
    });

    VisualTestContext::from_window(window.into(), cx).into_mut()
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

fn type_text(cx: &mut VisualTestContext, text: &str) {
    cx.simulate_input(text);
    settle(cx);
}

fn inline(cx: &mut TestAppContext) -> (Log, &mut VisualTestContext) {
    let log = Log::default();
    let cx = start(cx, {
        let log = log.clone();

        move |_| Inline { log }
    });

    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);

    (log, cx)
}

#[gpui::test]
fn enter_runs_the_highlighted_command_and_arrows_move_it(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    press(cx, "enter");
    press(cx, "down");
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["dashboard", "projects"]);
}

#[gpui::test]
fn tab_and_shift_tab_move_the_highlight_and_focus_stays_in_the_search(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    press(cx, "tab");
    press(cx, "enter");
    press(cx, "shift-tab");
    press(cx, "enter");
    press(cx, "shift-tab");
    press(cx, "enter");
    type_text(cx, "dash");
    press(cx, "enter");

    assert_eq!(
        *log.borrow(),
        ["projects", "dashboard", "settings", "dashboard"]
    );
}

#[gpui::test]
fn disabled_commands_are_skipped(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    press(cx, "down");
    press(cx, "down");
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["settings"]);
}

#[gpui::test]
fn typing_filters_ignoring_case_and_accents(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    type_text(cx, "CONFIGURACOES");
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["settings"]);
}

#[gpui::test]
fn keywords_are_searched_too(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    type_text(cx, "prefer");
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["settings"]);
}

#[gpui::test]
fn no_match_leaves_enter_with_nothing_to_run(cx: &mut TestAppContext) {
    let (log, cx) = inline(cx);

    type_text(cx, "zzz");
    press(cx, "enter");

    assert!(log.borrow().is_empty());
}

#[gpui::test]
fn the_dialog_opens_with_the_hotkey_focuses_the_search_and_closes_on_run(cx: &mut TestAppContext) {
    let log = Log::default();
    let handle = cx.update(OpenHandle::new);
    let cx = start(cx, {
        let (log, handle) = (log.clone(), handle.clone());

        move |_| Palette { handle, log }
    });

    press(cx, "secondary-k");
    assert!(cx.update(|_, cx| handle.is_open(cx)));

    type_text(cx, "proj");
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["projects"]);
    assert!(!cx.update(|_, cx| handle.is_open(cx)));
}

#[gpui::test]
fn escape_closes_the_dialog(cx: &mut TestAppContext) {
    let log = Log::default();
    let handle = cx.update(OpenHandle::new);
    let cx = start(cx, {
        let (log, handle) = (log.clone(), handle.clone());

        move |_| Palette { handle, log }
    });

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    press(cx, "escape");

    assert!(!cx.update(|_, cx| handle.is_open(cx)));
}

#[gpui::test]
fn the_dialog_starts_with_an_empty_search_every_time(cx: &mut TestAppContext) {
    let log = Log::default();
    let handle = cx.update(OpenHandle::new);
    let cx = start(cx, {
        let (log, handle) = (log.clone(), handle.clone());

        move |_| Palette { handle, log }
    });

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    type_text(cx, "proj");
    press(cx, "escape");

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
    press(cx, "enter");

    assert_eq!(*log.borrow(), ["dashboard"]);
}
