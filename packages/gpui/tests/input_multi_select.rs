use gpui::{
    Context, Entity, IntoElement, Render, SharedString, TestAppContext, VisualTestContext, Window,
    div, prelude::*,
};
use grid_gpui::{Appearance, Density, InputMultiSelect, InputOption, OpenHandle, Theme};

struct View {
    handle: OpenHandle,
    values: Vec<SharedString>,
    creatable: bool,
    locked: bool,
    max: Option<usize>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let options = ["Design", "Engineering", "Finance", "Jurídico", "Operações"]
            .into_iter()
            .map(|team| InputOption::new(team.to_lowercase(), team));
        let select = InputMultiSelect::new("teams", options)
            .handle(&self.handle)
            .value(self.values.clone())
            .creatable(self.creatable)
            .locked(self.locked)
            .on_value_change(move |values, _, cx| {
                let values = values.clone();

                view.update(cx, |view, cx| {
                    view.values = values;
                    cx.notify();
                });
            });

        div().size_full().child(match self.max {
            Some(max) => select.max(max),
            None => select,
        })
    }
}

fn open<'a>(
    values: &[&'static str],
    creatable: bool,
    locked: bool,
    max: Option<usize>,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    // Tab stops on the tags before the field.
    let stops = if locked { 1 } else { values.len() + 1 };
    let values: Vec<SharedString> = values.iter().map(|value| (*value).into()).collect();
    let (view, cx) = cx.add_window_view(|_, _| View {
        handle,
        values,
        creatable,
        locked,
        max,
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());

    for _ in 0..stops {
        cx.update(|window, cx| window.focus_next(cx));
    }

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

fn values(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| {
        view.values.iter().map(ToString::to_string).collect()
    })
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

#[gpui::test]
fn filtering_ignores_accents_and_enter_adds_the_highlighted_option(cx: &mut TestAppContext) {
    let (view, cx) = open(&[], false, false, None, cx);

    type_in(cx, "JURI");
    press(cx, "enter");

    assert_eq!(values(&view, cx), ["jurídico"]);
}

#[gpui::test]
fn chosen_options_leave_the_list_and_values_keep_their_order(cx: &mut TestAppContext) {
    let (view, cx) = open(&["design"], false, false, None, cx);

    press(cx, "down enter");
    assert_eq!(values(&view, cx), ["design", "engineering"]);

    press(cx, "enter");
    assert_eq!(values(&view, cx), ["design", "engineering", "finance"]);

    press(cx, "down enter");
    assert_eq!(
        values(&view, cx),
        ["design", "engineering", "finance", "operações"]
    );
}

#[gpui::test]
fn backspace_on_an_empty_field_removes_the_last_tag(cx: &mut TestAppContext) {
    let (view, cx) = open(&["design", "finance"], false, false, None, cx);

    press(cx, "backspace");
    assert_eq!(values(&view, cx), ["design"]);

    type_in(cx, "x");
    press(cx, "backspace");
    assert_eq!(values(&view, cx), ["design"]);
}

#[gpui::test]
fn escape_closes_the_list_and_then_clears_the_text(cx: &mut TestAppContext) {
    let (view, cx) = open(&[], false, false, None, cx);

    type_in(cx, "fin");
    assert!(is_open(&view, cx));

    press(cx, "escape");
    assert!(!is_open(&view, cx));

    press(cx, "escape");
    press(cx, "down enter");
    assert_eq!(values(&view, cx), ["design"]);
}

#[gpui::test]
fn a_creatable_field_adds_the_typed_text_with_enter_or_a_comma(cx: &mut TestAppContext) {
    let (view, cx) = open(&[], true, false, None, cx);

    type_in(cx, "urgent");
    press(cx, "enter");
    assert_eq!(values(&view, cx), ["urgent"]);

    type_in(cx, "later");
    press(cx, ",");
    assert_eq!(values(&view, cx), ["urgent", "later"]);
}

#[gpui::test]
fn text_that_is_already_an_option_or_a_tag_is_not_offered_to_create(cx: &mut TestAppContext) {
    let (view, cx) = open(&[], true, false, None, cx);

    type_in(cx, "design");
    press(cx, ",");
    assert!(values(&view, cx).is_empty());

    press(cx, "enter");
    assert_eq!(values(&view, cx), ["design"]);

    type_in(cx, "Design");
    press(cx, ",");
    assert_eq!(values(&view, cx), ["design"]);
}

#[gpui::test]
fn a_field_without_creatable_ignores_the_comma(cx: &mut TestAppContext) {
    let (view, cx) = open(&[], false, false, None, cx);

    type_in(cx, "zzz");
    press(cx, "enter");

    assert!(values(&view, cx).is_empty());
}

#[gpui::test]
fn max_stops_adding_and_closes_the_list(cx: &mut TestAppContext) {
    let (view, cx) = open(&["design"], false, false, Some(2), cx);

    press(cx, "down enter");
    assert_eq!(values(&view, cx), ["design", "engineering"]);

    press(cx, "down enter");
    type_in(cx, "fin");
    press(cx, "enter");
    assert_eq!(values(&view, cx), ["design", "engineering"]);
}

#[gpui::test]
fn a_locked_field_keeps_its_tags_and_ignores_keys(cx: &mut TestAppContext) {
    let (view, cx) = open(&["design"], false, true, None, cx);

    press(cx, "down enter backspace");
    type_in(cx, "fin");

    assert_eq!(values(&view, cx), ["design"]);
    assert!(!is_open(&view, cx));
}

fn press_and_release(cx: &mut VisualTestContext, key: &'static str) {
    let keystroke = gpui::Keystroke::parse(key).expect("a key");

    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: keystroke.clone(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent { keystroke });
    settle(cx);
}

#[gpui::test]
fn the_tags_take_the_focus_and_enter_removes_the_focused_one(cx: &mut TestAppContext) {
    let (view, cx) = open(&["design", "finance"], false, false, None, cx);

    cx.update(|window, cx| window.focus_prev(cx));
    cx.update(|window, cx| window.focus_prev(cx));
    settle(cx);
    press_and_release(cx, "backspace");
    assert_eq!(values(&view, cx), ["design", "finance"]);

    press_and_release(cx, "enter");
    assert_eq!(values(&view, cx), ["finance"]);

    // The focus goes to the field, where Backspace removes the last tag.
    press(cx, "backspace");
    assert!(values(&view, cx).is_empty());
}
