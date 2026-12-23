use gpui::{
    Context, Entity, IntoElement, Render, SharedString, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Density, InputCombobox, InputOption, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    value: Option<SharedString>,
    changes: Vec<Option<SharedString>>,
    options: Vec<InputOption>,
    locked: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            InputCombobox::new("city", self.options.clone())
                .handle(&self.handle)
                .value(self.value.clone())
                .locked(self.locked)
                .on_value_change(move |value, _, cx| {
                    let value = value.clone();

                    view.update(cx, |view, cx| {
                        view.value = value.clone();
                        view.changes.push(value);
                        cx.notify();
                    });
                }),
        )
    }
}

fn cities() -> Vec<InputOption> {
    [
        ("sp", "São Paulo"),
        ("ssa", "Salvador"),
        ("rj", "Rio de Janeiro"),
        ("cwb", "Curitiba"),
        ("sl", "São Luís"),
    ]
    .into_iter()
    .map(|(value, label)| InputOption::new(value, label))
    .collect()
}

fn open<'a>(
    options: Vec<InputOption>,
    value: Option<&'static str>,
    locked: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let (view, cx) = cx.add_window_view(|_, _| View {
        handle,
        value: value.map(Into::into),
        changes: Vec::new(),
        options,
        locked,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);

    (view, cx)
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

fn type_in(cx: &mut VisualTestContext, text: &str) {
    cx.simulate_input(text);
    settle(cx);
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Option<String>> {
    view.read_with(cx, |view, _| {
        view.changes
            .iter()
            .map(|value| value.as_ref().map(ToString::to_string))
            .collect()
    })
}

#[gpui::test]
fn typing_opens_the_list_and_filters_ignoring_case_and_accents(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), None, false, cx);

    type_in(cx, "SAO l");

    assert!(is_open(&view, cx));

    press(cx, "enter");

    assert_eq!(changes(&view, cx), [Some("sl".to_string())]);
    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn arrows_move_the_highlight_and_enter_picks_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), None, false, cx);

    type_in(cx, "sa");
    press(cx, "down enter");

    assert_eq!(changes(&view, cx), [Some("ssa".to_string())]);
}

#[gpui::test]
fn the_highlight_stops_at_both_ends_of_the_list(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), None, false, cx);

    type_in(cx, "sa");
    press(cx, "up up enter");
    assert_eq!(changes(&view, cx), [Some("sp".to_string())]);

    let (view, cx) = open(cities(), None, false, cx);

    type_in(cx, "sa");
    press(cx, "down down down down enter");
    assert_eq!(changes(&view, cx), [Some("sl".to_string())]);
}

#[gpui::test]
fn down_opens_a_closed_list_and_escape_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), Some("rj"), false, cx);

    assert!(!is_open(&view, cx));

    press(cx, "down");
    assert!(is_open(&view, cx));

    press(cx, "escape");
    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn emptying_the_text_clears_the_value(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), Some("rj"), false, cx);

    press(cx, "cmd-a backspace");

    assert_eq!(changes(&view, cx), [None]);
}

#[gpui::test]
fn text_with_no_match_shows_nothing_to_pick(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), None, false, cx);

    type_in(cx, "zzz");
    press(cx, "enter");

    assert!(changes(&view, cx).is_empty());
    assert!(is_open(&view, cx));
}

#[gpui::test]
fn leaving_the_field_puts_the_chosen_label_back(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), Some("rj"), false, cx);

    type_in(cx, "zzz");
    press(cx, "escape");
    cx.update(|window, cx| window.blur(cx));
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    press(cx, "down enter");

    assert_eq!(changes(&view, cx), [Some("sp".to_string())]);
}

#[gpui::test]
fn a_locked_field_does_not_open_or_change(cx: &mut TestAppContext) {
    let (view, cx) = open(cities(), Some("rj"), true, cx);

    press(cx, "down");
    type_in(cx, "sa");

    assert!(!is_open(&view, cx));
    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn a_long_list_filters_to_the_one_option_typed(cx: &mut TestAppContext) {
    let many = (0..10_000)
        .map(|index| InputOption::new(format!("o{index}"), format!("Option {index}")))
        .collect();
    let (view, cx) = open(many, None, false, cx);

    type_in(cx, "option 9999");
    press(cx, "enter");

    assert_eq!(changes(&view, cx), [Some("o9999".to_string())]);
}

fn accounts() -> Vec<InputOption> {
    vec![
        InputOption::new("a", "Alpha").group("Banks"),
        InputOption::new("c", "Cash")
            .group("Other")
            .keywords(["wallet"]),
        InputOption::new("b", "Bravo")
            .group("Banks")
            .description("Savings"),
    ]
}

#[gpui::test]
fn sections_keep_their_options_together_and_hidden_words_are_searched(cx: &mut TestAppContext) {
    let (view, cx) = open(accounts(), None, false, cx);

    press(cx, "down down enter");
    assert_eq!(changes(&view, cx), [Some("b".to_string())]);

    press(cx, "cmd-a backspace");
    type_in(cx, "wallet");
    press(cx, "enter");
    assert_eq!(changes(&view, cx).last(), Some(&Some("c".to_string())));
}

struct Masked {
    value: Option<SharedString>,
    changes: Vec<Option<SharedString>>,
}

impl Render for Masked {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            InputCombobox::new("account", accounts())
                .value(self.value.clone())
                .render_value(|_, _| "****")
                .on_value_change(move |value, _, cx| {
                    let value = value.clone();

                    view.update(cx, |view, cx| {
                        view.value = value.clone();
                        view.changes.push(value);
                        cx.notify();
                    });
                }),
        )
    }
}

#[gpui::test]
fn a_masked_value_leaves_the_box_empty_and_backspace_clears_it(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(|_, _| Masked {
        value: Some("a".into()),
        changes: Vec::new(),
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    press(cx, "cmd-a cmd-c");
    assert_eq!(cx.read_from_clipboard().and_then(|item| item.text()), None);

    press(cx, "backspace");
    view.read_with(cx, |view, _| assert_eq!(view.changes, [None]));
}
