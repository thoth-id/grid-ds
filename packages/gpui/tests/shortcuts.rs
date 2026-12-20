use gpui::{
    App, AppContext, Context, Entity, FocusHandle, Focusable, IntoElement, KeyDownEvent,
    KeyUpEvent, Keystroke, OperatingSystem, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, Density, Form, FormField, FormState, Input, InputState, ShortcutCatalog,
    ShortcutDef, ShortcutIssue, ShortcutsExt, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Field {
    Terms,
}

type Log = Rc<RefCell<Vec<String>>>;

fn catalog() -> ShortcutCatalog {
    ShortcutCatalog::new([
        ShortcutDef::new("go.dashboard", "g d", "Go to dashboard").within("Page"),
        ShortcutDef::new("go.projects", "g p", "Go to projects").within("Page"),
        ShortcutDef::new("project.new", "n", "New project").within("Page"),
        ShortcutDef::new("list.new", "n", "New item").within("List"),
        ShortcutDef::new("doc.save", "mod+s", "Save"),
        ShortcutDef::new("doc.chord", "mod+k mod+s", "Open settings"),
        ShortcutDef::new("global.x", "x", "Global x"),
        ShortcutDef::new("help.question", "shift+?", "Help"),
        ShortcutDef::new("panel.z", "z", "Panel z").within("Panel"),
    ])
}

struct Page {
    field: Entity<InputState>,
    focus: FocusHandle,
    form: Entity<FormState<Field>>,
    inside_form: FocusHandle,
    list: FocusHandle,
    log: Log,
    panel: FocusHandle,
    project_new_on: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let record = |id: &'static str| {
            let log = self.log.clone();

            move |_: &mut Window, _: &mut App| log.borrow_mut().push(id.to_string())
        };

        div()
            .size_full()
            .key_context("Page")
            .track_focus(&self.focus)
            .on_shortcut("go.dashboard", record("go.dashboard"))
            .on_shortcut("go.projects", record("go.projects"))
            .on_shortcut("doc.save", record("doc.save"))
            .on_shortcut("doc.chord", record("doc.chord"))
            .on_shortcut("global.x", record("global.x"))
            .on_shortcut("help.question", record("help.question"))
            .when(self.project_new_on, |page| {
                page.on_shortcut("project.new", record("project.new"))
            })
            .child(
                div()
                    .id("list")
                    .key_context("List")
                    .track_focus(&self.list)
                    .on_shortcut("list.new", record("list.new"))
                    .child("list"),
            )
            .child(
                div().key_context("Dialog").child(
                    div()
                        .id("panel")
                        .key_context("Panel")
                        .track_focus(&self.panel)
                        .on_shortcut("panel.z", record("panel.z"))
                        .on_shortcut("global.x", record("global.x"))
                        .child("panel"),
                ),
            )
            .child(Input::new("field", &self.field))
            .child(
                Form::new("form", &self.form)
                    .child(div().id("inside").track_focus(&self.inside_form).child("x")),
            )
    }
}

fn start(cx: &mut TestAppContext) -> (&mut VisualTestContext, Entity<Page>, Log) {
    let log = Log::default();

    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        assert!(catalog().bind(cx).is_empty());
    });
    let window = cx.add_window({
        let log = log.clone();

        move |window, cx| {
            let page = cx.new(|cx| Page {
                field: cx.new(|cx| InputState::new(window, cx)),
                focus: cx.focus_handle(),
                form: cx.new(|cx| {
                    FormState::new().field(
                        FormField::value(Field::Terms, false).label("Terms"),
                        window,
                        cx,
                    )
                }),
                inside_form: cx.focus_handle(),
                list: cx.focus_handle(),
                log,
                panel: cx.focus_handle(),
                project_new_on: true,
            });

            Root::new(page, window, cx)
        }
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();
    let page = cx.update(|window, cx| {
        window.draw(cx).clear(cx);
        window
            .root::<Root>()
            .flatten()
            .expect("root")
            .read(cx)
            .view()
            .clone()
            .downcast::<Page>()
            .expect("page")
    });

    (cx, page, log)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn focus(cx: &mut VisualTestContext, handle: FocusHandle) {
    cx.update(|window, cx| window.focus(&handle, cx));
    settle(cx);
}

fn mac(cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| cx.platform_info().is_mac())
}

/// A key press and release, the way a keyboard sends them.
fn tap(cx: &mut VisualTestContext, keys: &str) {
    let os = if mac(cx) {
        OperatingSystem::Mac
    } else {
        OperatingSystem::Linux
    };

    for key in keys.split_whitespace() {
        cx.simulate_keystrokes(key);
        cx.simulate_event(KeyUpEvent {
            keystroke: Keystroke::parse_with_os(key, os).expect("keystroke"),
        });
    }

    settle(cx);
}

fn taken(log: &Log) -> Vec<String> {
    log.borrow_mut().drain(..).collect()
}

#[gpui::test]
fn a_key_and_a_sequence_run_the_handler_of_their_id(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());

    focus(cx, focus_handle);
    tap(cx, "g d");
    assert_eq!(taken(&log), ["go.dashboard"]);

    tap(cx, "g p");
    assert_eq!(taken(&log), ["go.projects"]);

    tap(cx, "g y");
    tap(cx, "d");
    assert!(taken(&log).is_empty());

    tap(cx, "n");
    assert_eq!(taken(&log), ["project.new"]);
}

#[gpui::test]
fn modifier_chords_and_a_question_mark_follow_the_platform(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());
    let modifier = if mac(cx) { "cmd" } else { "ctrl" };

    focus(cx, focus_handle);
    tap(cx, &format!("{modifier}-s"));
    assert_eq!(taken(&log), ["doc.save"]);

    tap(cx, &format!("{modifier}-k {modifier}-s"));
    assert_eq!(taken(&log), ["doc.chord"]);

    let question = Keystroke {
        modifiers: gpui::Modifiers::shift(),
        key: "/".into(),
        key_char: Some("?".into()),
    };

    cx.update(|window, cx| window.dispatch_keystroke(question, cx));
    assert_eq!(taken(&log), ["help.question"]);
}

#[gpui::test]
fn the_deepest_context_wins_and_a_context_limits_a_key(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let (page_focus, list) =
        cx.update(|_, cx| (page.read(cx).focus.clone(), page.read(cx).list.clone()));

    focus(cx, list);
    tap(cx, "n");
    assert_eq!(taken(&log), ["list.new"]);

    tap(cx, "g d");
    assert_eq!(taken(&log), ["go.dashboard"]);

    focus(cx, page_focus);
    tap(cx, "n");
    assert_eq!(taken(&log), ["project.new"]);
}

#[gpui::test]
fn single_keys_never_run_in_a_text_field_or_a_form(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let (field, inside) = cx.update(|_, cx| {
        (
            page.read(cx).field.read(cx).focus_handle(cx),
            page.read(cx).inside_form.clone(),
        )
    });
    let modifier = if mac(cx) { "cmd" } else { "ctrl" };

    focus(cx, field);
    tap(cx, "x");
    tap(cx, "g d");
    tap(cx, "n");
    assert!(taken(&log).is_empty());
    assert_eq!(
        cx.update(|_, cx| page.read(cx).field.read(cx).value().to_string()),
        "xgdn"
    );

    tap(cx, &format!("{modifier}-s"));
    assert_eq!(taken(&log), ["doc.save"]);

    focus(cx, inside);
    tap(cx, "x");
    tap(cx, "g d");
    assert!(taken(&log).is_empty());

    tap(cx, &format!("{modifier}-s"));
    assert_eq!(taken(&log), ["doc.save"]);
}

#[gpui::test]
fn a_held_key_runs_once(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());
    let down = |cx: &mut VisualTestContext, is_held: bool| {
        cx.simulate_event(KeyDownEvent {
            keystroke: Keystroke::parse("x").expect("keystroke"),
            is_held,
            prefer_character_input: false,
        });
    };

    focus(cx, focus_handle);
    down(cx, false);
    down(cx, true);
    down(cx, true);
    assert_eq!(taken(&log), ["global.x"]);

    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("x").expect("keystroke"),
    });
    down(cx, false);
    assert_eq!(taken(&log), ["global.x"]);
}

#[gpui::test]
fn a_handler_registered_only_while_enabled_does_not_run_otherwise(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());

    focus(cx, focus_handle);
    cx.update(|_, cx| {
        page.update(cx, |page, cx| {
            page.project_new_on = false;
            cx.notify();
        })
    });
    settle(cx);
    tap(cx, "n");
    assert!(taken(&log).is_empty());
}

#[gpui::test]
fn bind_reports_conflicts_and_bad_entries(cx: &mut TestAppContext) {
    let issues = cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");

        ShortcutCatalog::new([
            ShortcutDef::new("a", "c", "A"),
            ShortcutDef::new("b", "c", "B"),
            ShortcutDef::new("same-page", "p", "P").within("Page"),
            ShortcutDef::new("same-list", "p", "P").within("List"),
            ShortcutDef::new("short", "g", "G"),
            ShortcutDef::new("long", "g d", "G D"),
            ShortcutDef::new("bad", "g xx", "Bad"),
            ShortcutDef::new("bad-context", "q", "Bad").within("(("),
            ShortcutDef::new("a", "z", "Again"),
        ])
        .bind(cx)
    });

    assert_eq!(
        issues,
        [
            ShortcutIssue::Conflict {
                first: "a".into(),
                keys: "c".into(),
                prefix: false,
                second: "b".into()
            },
            ShortcutIssue::Conflict {
                first: "short".into(),
                keys: "g".into(),
                prefix: true,
                second: "long".into()
            },
            ShortcutIssue::InvalidKeys {
                id: "bad".into(),
                keys: "g xx".into()
            },
            ShortcutIssue::InvalidContext {
                id: "bad-context".into(),
                within: "((".into()
            },
            ShortcutIssue::DuplicateId { id: "a".into() },
        ]
    );
}

#[gpui::test]
fn a_second_catalog_is_checked_against_the_first(cx: &mut TestAppContext) {
    let issues = cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        assert!(
            ShortcutCatalog::new([ShortcutDef::new("one", "m", "One")])
                .bind(cx)
                .is_empty()
        );

        ShortcutCatalog::new([ShortcutDef::new("two", "m", "Two")]).bind(cx)
    });

    assert_eq!(issues.len(), 1);
    assert!(
        issues[0]
            .to_string()
            .contains("\"one\" and \"two\" both use \"m\"")
    );
}

/// A key down with no key up, which is what a lost key up looks like.
fn down(cx: &mut VisualTestContext, key: &str) {
    cx.simulate_keystrokes(key);
}

#[gpui::test]
fn a_key_inside_a_dialog_runs_only_with_a_context_inside_it(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let panel = cx.update(|_, cx| page.read(cx).panel.clone());

    focus(cx, panel);
    tap(cx, "z");
    assert_eq!(taken(&log), ["panel.z"]);

    tap(cx, "x");
    assert!(taken(&log).is_empty());
}

#[gpui::test]
fn a_press_after_a_pause_runs_even_when_its_key_up_was_lost(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());
    let modifier = if mac(cx) { "cmd" } else { "ctrl" };

    focus(cx, focus_handle);
    down(cx, &format!("{modifier}-s"));
    std::thread::sleep(Duration::from_millis(300));
    down(cx, &format!("{modifier}-s"));
    assert_eq!(taken(&log), ["doc.save", "doc.save"]);
}

#[gpui::test]
fn a_burst_of_repeats_runs_once(cx: &mut TestAppContext) {
    let (cx, page, log) = start(cx);
    let focus_handle = cx.update(|_, cx| page.read(cx).focus.clone());

    focus(cx, focus_handle);

    for _ in 0..4 {
        down(cx, "x");
        std::thread::sleep(Duration::from_millis(30));
    }

    assert_eq!(taken(&log), ["global.x"]);
}
