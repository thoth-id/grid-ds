use gpui::{
    ClipboardItem, Context, Entity, Focusable, IntoElement, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, CodeEditor, CodeEditorState, Density, Theme};

struct View {
    locked: bool,
    state: Entity<CodeEditorState>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(500.0)).child(
            CodeEditor::new("editor", &self.state)
                .title("a.toml")
                .locked(self.locked)
                .min_rows(3),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    locked: bool,
) -> (Entity<CodeEditorState>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(move |window, cx| View {
        locked,
        state: CodeEditor::state("a = 1\n  b = 2", window, cx),
    });
    let state = view.read_with(cx, |view, _| view.state.clone());

    settle(cx);

    (state, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..4 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn value(state: &Entity<CodeEditorState>, cx: &mut VisualTestContext) -> String {
    cx.update(|_, cx| state.read(cx).value().to_string())
}

fn focus(state: &Entity<CodeEditorState>, cx: &mut VisualTestContext) {
    cx.update(|window, cx| {
        window.activate_window();
        state.update(cx, |state, cx| state.focus(window, cx));
    });
    settle(cx);
}

#[gpui::test]
fn typing_edits_and_tab_indents(cx: &mut TestAppContext) {
    let (state, cx) = open(cx, false);

    focus(&state, cx);
    cx.simulate_keystrokes("cmd-a backspace x");
    assert_eq!(value(&state, cx), "x");

    cx.simulate_keystrokes("tab");
    assert_eq!(value(&state, cx), "x  ", "Tab inserts the indent unit");
}

#[gpui::test]
fn a_locked_editor_keeps_its_text(cx: &mut TestAppContext) {
    let (state, cx) = open(cx, true);

    focus(&state, cx);
    cx.simulate_keystrokes("x");
    assert_eq!(value(&state, cx), "a = 1\n  b = 2");
}

#[gpui::test]
fn copy_takes_the_current_text(cx: &mut TestAppContext) {
    let (state, cx) = open(cx, false);

    focus(&state, cx);
    cx.simulate_keystrokes("cmd-a backspace y");
    cx.update(|_, cx| cx.write_to_clipboard(ClipboardItem::new_string("before".into())));
    cx.simulate_click(point(px(460.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert_eq!(
        cx.update(|_, cx| cx.read_from_clipboard().and_then(|item| item.text())),
        Some("y".to_string())
    );
}

#[gpui::test]
fn escape_then_tab_leaves_the_editor_and_any_other_key_keeps_it(cx: &mut TestAppContext) {
    let (state, cx) = open(cx, false);

    focus(&state, cx);
    cx.simulate_keystrokes("escape tab");
    assert!(!cx.update(|window, cx| state.read(cx).focus_handle(cx).is_focused(window)));
    assert_eq!(
        value(&state, cx),
        "a = 1\n  b = 2",
        "the Tab did not indent"
    );

    focus(&state, cx);
    cx.simulate_keystrokes("escape x tab");
    assert!(cx.update(|window, cx| state.read(cx).focus_handle(cx).is_focused(window)));
    assert!(
        value(&state, cx).contains('x'),
        "x was typed and Tab indented"
    );

    cx.simulate_keystrokes("escape shift-tab");
    assert!(!cx.update(|window, cx| state.read(cx).focus_handle(cx).is_focused(window)));
}

#[gpui::test]
fn escape_does_not_carry_over_a_blur(cx: &mut TestAppContext) {
    let (state, cx) = open(cx, false);

    focus(&state, cx);
    cx.simulate_keystrokes("escape");
    cx.update(|window, cx| window.blur(cx));
    settle(cx);

    focus(&state, cx);
    cx.simulate_keystrokes("tab");

    assert!(cx.update(|window, cx| state.read(cx).focus_handle(cx).is_focused(window)));
    assert_ne!(value(&state, cx), "a = 1\n  b = 2", "Tab indented");
}

struct Labelled {
    disabled: bool,
    state: Entity<CodeEditorState>,
}

impl Render for Labelled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(500.0)).child(
            CodeEditor::new("editor", &self.state)
                .label("Config")
                .disabled(self.disabled),
        )
    }
}

fn click_label(disabled: bool, cx: &mut TestAppContext) -> bool {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (_, cx) = cx.add_window_view(move |window, cx| Labelled {
        disabled,
        state: CodeEditor::state("a = 1", window, cx),
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.simulate_click(point(px(10.0), px(8.0)), Modifiers::default());
    settle(cx);

    cx.update(|window, cx| window.focused(cx).is_some())
}

#[gpui::test]
fn clicking_the_label_focuses_the_editor(cx: &mut TestAppContext) {
    assert!(click_label(false, cx));
}

#[gpui::test]
fn clicking_the_label_of_a_disabled_editor_focuses_nothing(cx: &mut TestAppContext) {
    assert!(!click_label(true, cx));
}
