use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, CheckLayout, Density, InputRadio, InputRadioOption, Theme};

struct Form {
    after: FocusHandle,
    before: FocusHandle,
    disabled: bool,
    locked: bool,
    min_width: f32,
    value: Option<SharedString>,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = cx.entity();

        div()
            .w(px(400.0))
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                InputRadio::new("plan")
                    .label("Plan")
                    .layout(CheckLayout::Cells)
                    .min_width(px(self.min_width))
                    .disabled(self.disabled)
                    .locked(self.locked)
                    .options([
                        InputRadioOption::new("free", "Free").description("1 project"),
                        InputRadioOption::new("pro", "Pro").description("10 projects"),
                        InputRadioOption::new("team", "Team").disabled(true),
                        InputRadioOption::new("scale", "Scale"),
                    ])
                    .when_some(self.value.clone(), |radio, value| radio.value(value))
                    .on_value_change(move |value, _, cx| {
                        form.update(cx, |form, cx| {
                            form.value = Some(value.clone());
                            cx.notify();
                        })
                    }),
            )
            .child(div().id("after").size(px(10.0)).track_focus(&self.after))
    }
}

fn open<'a>(
    cx: &'a mut TestAppContext,
    value: Option<&'static str>,
    disabled: bool,
) -> (gpui::Entity<Form>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|window, cx| {
        let before = cx.focus_handle().tab_stop(true);
        before.focus(window, cx);

        Form {
            after: cx.focus_handle().tab_stop(true),
            before,
            disabled,
            locked: false,
            min_width: 100.0,
            value: value.map(Into::into),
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

fn value(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) -> Option<String> {
    form.read_with(cx, |form, _| form.value.as_ref().map(ToString::to_string))
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn a_click_chooses_a_cell_and_replaces_the_choice(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("free"), false);

    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());

    assert_eq!(value(&form, cx), Some("pro".to_string()));
}

#[gpui::test]
fn arrows_choose_skip_disabled_cells_and_home_end_jump(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("pro"), false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&form, cx), Some("scale".to_string()), "skips the disabled cell");

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&form, cx), Some("free".to_string()));

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&form, cx), Some("scale".to_string()));
}

#[gpui::test]
fn the_cells_are_one_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("scale"), false);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "left");
    assert_eq!(value(&form, cx), Some("pro".to_string()), "entered on the chosen cell");

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_skipped_by_tab(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("free"), true);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.simulate_click(point(px(150.0), px(30.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });

    assert_eq!(value(&form, cx), Some("free".to_string()));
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
    let (form, cx) = open(cx, Some("free"), false);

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

    assert_eq!(value(&form, cx), Some("free".to_string()));
}

#[gpui::test]
fn cells_wrap_to_a_new_row_at_min_width(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("free"), false);

    form.update(cx, |form, cx| {
        form.min_width = 150.0;
        cx.notify();
    });
    settle(cx);
    cx.simulate_click(point(px(300.0), px(100.0)), Modifiers::default());

    assert_eq!(value(&form, cx), Some("scale".to_string()));
}
