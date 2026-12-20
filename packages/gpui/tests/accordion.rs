use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Accordion, AccordionItem, Appearance, Density, Theme};

struct View {
    multiple: bool,
    value: Vec<SharedString>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().w(px(400.0)).child(
            Accordion::new("faq")
                .multiple(self.multiple)
                .items([
                    AccordionItem::new("billing", "When am I charged?", "On the first day."),
                    AccordionItem::new("cancel", "Can I cancel?", "Yes.").disabled(true),
                    AccordionItem::new("invoice", "Where are my invoices?", "In Billing."),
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

fn click(cx: &mut VisualTestContext, y: f32) {
    cx.simulate_click(point(px(40.0), px(y)), Modifiers::default());
}

#[gpui::test]
fn opening_a_section_closes_the_others_and_a_click_on_it_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false, &["billing"]);

    // The test clock does not advance animations: without this the closing panel keeps its height.
    cx.update(|_, cx| cx.set_reduce_motion(true));
    click(cx, 145.0);
    assert_eq!(value(&view, cx), ["invoice"]);

    click(cx, 110.0);
    assert_eq!(value(&view, cx), Vec::<String>::new());
}

#[gpui::test]
fn multiple_keeps_the_open_sections(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true, &["billing"]);

    click(cx, 145.0);

    assert_eq!(value(&view, cx), ["billing", "invoice"]);
}

#[gpui::test]
fn disabled_sections_ignore_clicks_and_are_skipped_by_tab(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true, &[]);

    click(cx, 60.0);
    assert_eq!(value(&view, cx), Vec::<String>::new());

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    assert_eq!(value(&view, cx), ["invoice"]);
}
