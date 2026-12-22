use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, CheckLayout, Density, InputCheckbox, InputCheckboxOption, Theme};

struct Form {
    after: FocusHandle,
    before: FocusHandle,
    disabled: bool,
    locked: bool,
    layout: CheckLayout,
    value: Vec<SharedString>,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = cx.entity();

        div()
            .w(px(400.0))
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                InputCheckbox::new("plan")
                    .label("Plan")
                    .min_width(px(100.0))
                    .layout(self.layout)
                    .disabled(self.disabled)
                    .locked(self.locked)
                    .options([
                        InputCheckboxOption::new("free", "Free").description("1 project"),
                        InputCheckboxOption::new("pro", "Pro").description("10 projects"),
                        InputCheckboxOption::new("team", "Team").disabled(true),
                        InputCheckboxOption::new("scale", "Scale"),
                    ])
                    .value(self.value.clone())
                    .on_value_change(move |value, _, cx| {
                        form.update(cx, |form, cx| {
                            form.value = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
            .child(div().id("after").size(px(10.0)).track_focus(&self.after))
    }
}

fn open<'a>(
    cx: &'a mut TestAppContext,
    layout: CheckLayout,
    value: &[&'static str],
    disabled: bool,
) -> (gpui::Entity<Form>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let value: Vec<SharedString> = value.iter().map(|&item| item.into()).collect();

    cx.add_window_view(|window, cx| {
        let before = cx.focus_handle().tab_stop(true);
        before.focus(window, cx);

        Form {
            after: cx.focus_handle().tab_stop(true),
            before,
            disabled,
            locked: false,
            layout,
            value,
        }
    })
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

fn value(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) -> Vec<String> {
    form.read_with(cx, |form, _| {
        form.value.iter().map(ToString::to_string).collect()
    })
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn cells_toggle_each_option_and_keep_the_order(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::Cells, &["scale"], false);

    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());
    assert_eq!(value(&form, cx), ["scale", "pro"]);

    settle(cx);
    cx.simulate_click(point(px(50.0), px(30.0)), Modifiers::default());
    assert_eq!(value(&form, cx), ["scale", "pro", "free"]);

    settle(cx);
    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());
    assert_eq!(value(&form, cx), ["scale", "free"]);
}

#[gpui::test]
fn each_cell_is_a_tab_stop_and_space_toggles(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::Cells, &[], false);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(value(&form, cx), ["pro"]);
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_skipped_by_tab(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::Cells, &["free"], true);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });

    assert_eq!(value(&form, cx), ["free"]);
}

fn lock(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) {
    form.update(cx, |form, cx| {
        form.locked = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn locked_keeps_the_choice_and_focus_but_reports_no_change(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::Cells, &["free"], false);

    lock(&form, cx);
    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(
            window.focused(cx).is_some(),
            "a locked choice is still a tab stop"
        );
    });
    press(cx, "right");
    press(cx, "space");

    assert_eq!(value(&form, cx), ["free"]);
}

#[gpui::test]
fn the_list_layout_toggles_by_click_and_space(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::List, &["scale"], false);

    cx.simulate_click(point(px(40.0), px(10.0)), Modifiers::default());
    assert_eq!(value(&form, cx), ["scale", "free"]);

    settle(cx);
    cx.simulate_click(point(px(40.0), px(10.0)), Modifiers::default());
    assert_eq!(value(&form, cx), ["scale"]);

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    assert_eq!(
        value(&form, cx),
        ["scale", "pro"],
        "the click left the focus on the first option"
    );
}

#[gpui::test]
fn the_list_layout_skips_a_disabled_option(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, CheckLayout::List, &[], false);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(value(&form, cx), ["scale"], "the third tab stop is the fourth option");
}
