use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, ToggleGroup, ToggleGroupItem};

struct View {
    multiple: bool,
    value: Vec<SharedString>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            ToggleGroup::new("status")
                .label("Status filter")
                .multiple(self.multiple)
                .items([
                    ToggleGroupItem::new("paid", "Paid"),
                    ToggleGroupItem::new("due", "Due"),
                    ToggleGroupItem::new("draft", "Draft").disabled(true),
                ])
                .value(self.value.clone())
                .on_value_change(move |value, _, cx| {
                    view.update(cx, |view, cx| {
                        view.value = value.to_vec();
                        cx.notify();
                    })
                }),
        )
    }
}

fn open<'a>(
    cx: &'a mut TestAppContext,
    multiple: bool,
    value: &[&'static str],
) -> (gpui::Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let value = value.iter().map(|&item| item.into()).collect();

    cx.add_window_view(|_, _| View { multiple, value })
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
}

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| {
        view.value.iter().map(ToString::to_string).collect()
    })
}

fn click(cx: &mut VisualTestContext, x: f32) {
    cx.simulate_click(point(px(x), px(18.0)), Modifiers::default());
}

#[gpui::test]
fn several_items_can_be_on(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true, &["paid"]);

    click(cx, 80.0);
    assert_eq!(value(&view, cx), ["paid", "due"]);

    click(cx, 20.0);
    assert_eq!(value(&view, cx), ["due"]);
}

#[gpui::test]
fn single_keeps_at_most_one_on_and_a_press_on_it_turns_it_off(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false, &["paid"]);

    click(cx, 80.0);
    assert_eq!(value(&view, cx), ["due"]);

    click(cx, 80.0);
    assert_eq!(value(&view, cx), Vec::<String>::new());
}

#[gpui::test]
fn every_item_is_a_tab_stop_and_disabled_ones_are_skipped(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true, &[]);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    assert_eq!(value(&view, cx), ["due"]);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    assert_eq!(
        value(&view, cx),
        ["due", "paid"],
        "the disabled item was skipped"
    );

    click(cx, 150.0);
    assert_eq!(value(&view, cx), ["due", "paid"]);
}
