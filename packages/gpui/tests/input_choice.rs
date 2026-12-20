use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputChoice, InputChoiceOption, Theme};

struct Form {
    after: FocusHandle,
    before: FocusHandle,
    disabled: bool,
    locked: bool,
    multiple: bool,
    value: Vec<SharedString>,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = cx.entity();

        div()
            .w(px(400.0))
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                InputChoice::new("plan")
                    .label("Plan")
                    .min_width(px(100.0))
                    .multiple(self.multiple)
                    .disabled(self.disabled)
                    .locked(self.locked)
                    .options([
                        InputChoiceOption::new("free", "Free").description("1 project"),
                        InputChoiceOption::new("pro", "Pro").description("10 projects"),
                        InputChoiceOption::new("team", "Team").disabled(true),
                        InputChoiceOption::new("scale", "Scale"),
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
    multiple: bool,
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
            multiple,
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
fn a_click_chooses_one_cell_and_replaces_the_choice(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["free"], false);

    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());

    assert_eq!(value(&form, cx), ["pro"]);
}

#[gpui::test]
fn arrows_choose_skip_disabled_cells_and_home_end_jump(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["pro"], false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&form, cx), ["scale"], "skips the disabled cell");

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&form, cx), ["free"]);

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&form, cx), ["scale"]);
}

#[gpui::test]
fn the_single_choice_is_one_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["scale"], false);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "left");
    assert_eq!(value(&form, cx), ["pro"], "entered on the chosen cell");

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
}

#[gpui::test]
fn multiple_toggles_each_cell_and_keeps_the_order(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true, &["scale"], false);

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
fn multiple_cells_are_tab_stops_and_space_toggles(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true, &[], false);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(value(&form, cx), ["pro"]);
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_skipped_by_tab(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["free"], true);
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
    let (form, cx) = open(cx, false, &["free"], false);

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
