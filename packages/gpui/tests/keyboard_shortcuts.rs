use gpui::{
    AppContext, Context, Entity, FocusHandle, Focusable, IntoElement, KeyUpEvent, Keystroke,
    Modifiers, Render, TestAppContext, VisualTestContext, Window, div, prelude::*,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, Density, Form, FormField, FormState, Input, InputState, KeyboardShortcuts,
    KeyboardShortcutsGroup, KeyboardShortcutsItem, OpenHandle, Theme,
};
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Field {
    Terms,
}

struct Page {
    dialog: OpenHandle,
    field: Entity<InputState>,
    form: Entity<FormState<Field>>,
    inside_form: FocusHandle,
    outside: FocusHandle,
    hotkey: Option<&'static str>,
    listed: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .child(Input::new("field", &self.field))
            .child(
                Form::new("form", &self.form)
                    .child(div().id("inside").track_focus(&self.inside_form).child("x")),
            )
            .child(div().id("outside").track_focus(&self.outside).child("y"))
            .child(if self.listed {
                KeyboardShortcuts::new("shortcuts")
                    .hotkey(self.hotkey)
                    .handle(&self.dialog)
            } else {
                KeyboardShortcuts::new("shortcuts")
                    .hotkey(self.hotkey)
                    .handle(&self.dialog)
                    .groups([KeyboardShortcutsGroup::new("Site-wide").items([
                        KeyboardShortcutsItem::new("Go to dashboard", "G D"),
                        KeyboardShortcutsItem::new("Open", "O").or("↵"),
                    ])])
            })
    }
}

fn start(cx: &mut TestAppContext) -> (&mut VisualTestContext, Entity<Page>, OpenHandle) {
    start_with(cx, false)
}

fn start_with(
    cx: &mut TestAppContext,
    listed: bool,
) -> (&mut VisualTestContext, Entity<Page>, OpenHandle) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let dialog = cx.update(OpenHandle::new);
    let window = cx.add_window({
        let dialog = dialog.clone();

        move |window, cx| {
            let page = cx.new(|cx| Page {
                dialog,
                field: cx.new(|cx| InputState::new(window, cx)),
                form: cx.new(|cx| {
                    FormState::new().field(
                        FormField::value(Field::Terms, false).label("Terms"),
                        window,
                        cx,
                    )
                }),
                inside_form: cx.focus_handle(),
                outside: cx.focus_handle(),
                hotkey: Some("?"),
                listed,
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

    (cx, page, dialog)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn press_character(cx: &mut VisualTestContext, key: &str, text: &str, modifiers: Modifiers) {
    let keystroke = Keystroke {
        modifiers,
        key: key.into(),
        key_char: Some(text.into()),
    };

    cx.update(|window, cx| window.dispatch_keystroke(keystroke.clone(), cx));
    cx.simulate_event(KeyUpEvent { keystroke });
    settle(cx);
}

/// The key press a keyboard sends for `?`: the key on the cap is "/", the character is "?".
fn question_mark(cx: &mut VisualTestContext, extra: Modifiers) {
    let modifiers = Modifiers {
        shift: true,
        ..extra
    };

    let keystroke = Keystroke {
        modifiers,
        key: "/".into(),
        key_char: Some("?".into()),
    };

    cx.update(|window, cx| window.dispatch_keystroke(keystroke.clone(), cx));
    cx.simulate_event(KeyUpEvent { keystroke });
    settle(cx);
}

fn is_open(cx: &mut VisualTestContext, dialog: &OpenHandle) -> bool {
    cx.update(|_, cx| dialog.is_open(cx))
}

fn focus(cx: &mut VisualTestContext, handle: FocusHandle) {
    cx.update(|window, cx| window.focus(&handle, cx));
    settle(cx);
}

#[gpui::test]
fn the_question_mark_opens_it_from_anywhere_and_escape_closes_it(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start(cx);
    let outside = cx.update(|_, cx| page.read(cx).outside.clone());

    focus(cx, outside);
    question_mark(cx, Modifiers::default());
    assert!(is_open(cx, &dialog));

    cx.simulate_keystrokes("escape");
    settle(cx);
    assert!(!is_open(cx, &dialog));
}

#[gpui::test]
fn it_stays_closed_while_the_user_types_or_works_in_a_form(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start(cx);
    let (field, inside) = cx.update(|_, cx| {
        let page = page.read(cx);

        (
            page.field.read(cx).focus_handle(cx),
            page.inside_form.clone(),
        )
    });

    focus(cx, field);
    question_mark(cx, Modifiers::default());
    assert!(!is_open(cx, &dialog));

    focus(cx, inside);
    question_mark(cx, Modifiers::default());
    assert!(!is_open(cx, &dialog));
}

#[gpui::test]
fn modifiers_other_than_shift_do_not_open_it(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start(cx);
    let outside = cx.update(|_, cx| page.read(cx).outside.clone());

    focus(cx, outside);
    // Option can type a `?` on macOS, so only Ctrl and Cmd are commands everywhere.
    for modifiers in [Modifiers::control(), Modifiers::command()] {
        question_mark(cx, modifiers);
    }

    assert!(!is_open(cx, &dialog));
}

#[gpui::test]
fn the_hotkey_follows_the_prop(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start(cx);
    let outside = cx.update(|_, cx| page.read(cx).outside.clone());
    let set = |cx: &mut VisualTestContext, hotkey: Option<&'static str>| {
        cx.update(|_, cx| {
            page.update(cx, |page, cx| {
                page.hotkey = hotkey;
                cx.notify();
            })
        });
        settle(cx);
    };
    let close = |cx: &mut VisualTestContext| {
        cx.update(|window, cx| dialog.close(window, cx));
        settle(cx);
    };

    focus(cx, outside);
    set(cx, None);
    question_mark(cx, Modifiers::default());
    assert!(!is_open(cx, &dialog));

    set(cx, Some("?"));
    question_mark(cx, Modifiers::default());
    assert!(is_open(cx, &dialog));
    close(cx);

    set(cx, Some("h"));
    question_mark(cx, Modifiers::default());
    assert!(!is_open(cx, &dialog));
    press_character(cx, "h", "h", Modifiers::default());
    assert!(is_open(cx, &dialog));
    close(cx);

    set(cx, None);
    press_character(cx, "h", "h", Modifiers::default());
    assert!(!is_open(cx, &dialog));
}

#[gpui::test]
fn a_held_question_mark_opens_it_once(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start(cx);
    let outside = cx.update(|_, cx| page.read(cx).outside.clone());
    let question = Keystroke {
        modifiers: Modifiers::shift(),
        key: "/".into(),
        key_char: Some("?".into()),
    };

    focus(cx, outside);
    cx.update(|window, cx| window.dispatch_keystroke(question.clone(), cx));
    settle(cx);
    assert!(is_open(cx, &dialog));

    cx.update(|window, cx| dialog.close(window, cx));
    settle(cx);
    cx.update(|window, cx| window.dispatch_keystroke(question.clone(), cx));
    settle(cx);
    assert!(!is_open(cx, &dialog));

    cx.simulate_event(KeyUpEvent {
        keystroke: question,
    });
    question_mark(cx, Modifiers::default());
    assert!(is_open(cx, &dialog));
}

#[gpui::test]
fn without_groups_it_lists_the_catalog(cx: &mut TestAppContext) {
    let (cx, page, dialog) = start_with(cx, true);
    let outside = cx.update(|_, cx| page.read(cx).outside.clone());

    cx.update(|_, cx| {
        let issues = grid_gpui::ShortcutCatalog::new([
            grid_gpui::ShortcutDef::new("go", "g d", "Go to dashboard").group("Navigation"),
            grid_gpui::ShortcutDef::new("save", "mod+s", "Save"),
        ])
        .bind(cx);

        assert!(issues.is_empty());
    });
    focus(cx, outside);
    question_mark(cx, Modifiers::default());
    assert!(is_open(cx, &dialog));
}

#[gpui::test]
fn the_question_mark_opens_it_again_after_a_pause_without_a_key_up(cx: &mut TestAppContext) {
    let (cx, _, dialog) = start(cx);
    let question = Keystroke {
        modifiers: Modifiers::shift(),
        key: "/".into(),
        key_char: Some("?".into()),
    };

    // No element has focus, so no key up reaches the window.
    cx.update(|window, cx| window.dispatch_keystroke(question.clone(), cx));
    settle(cx);
    assert!(is_open(cx, &dialog));

    cx.update(|window, cx| dialog.close(window, cx));
    settle(cx);
    std::thread::sleep(Duration::from_millis(300));
    cx.update(|window, cx| window.dispatch_keystroke(question, cx));
    settle(cx);
    assert!(is_open(cx, &dialog));
}
