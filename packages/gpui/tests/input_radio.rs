use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputRadio, InputRadioOption, Theme};

struct Form {
    after: FocusHandle,
    before: FocusHandle,
    disabled: bool,
    locked: bool,
    value: Option<SharedString>,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = cx.entity();

        div()
            .size_full()
            .child(div().id("before").size(px(10.0)).track_focus(&self.before))
            .child(
                InputRadio::new("billing")
                    .label("Billing")
                    .disabled(self.disabled)
                    .locked(self.locked)
                    .options([
                        InputRadioOption::new("monthly", "Monthly"),
                        InputRadioOption::new("yearly", "Yearly"),
                        InputRadioOption::new("custom", "Custom").disabled(true),
                        InputRadioOption::new("lifetime", "Lifetime").description("Pay once"),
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
    form.read_with(cx, |form, _| {
        form.value.as_ref().map(|value| value.to_string())
    })
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn clicking_an_option_chooses_it(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("monthly"), false);

    cx.simulate_click(point(px(40.0), px(46.0)), Modifiers::default());

    assert_eq!(value(&form, cx).as_deref(), Some("yearly"));
}

#[gpui::test]
fn tab_enters_on_the_chosen_option_and_arrows_choose_and_wrap(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("yearly"), false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    assert_eq!(
        value(&form, cx).as_deref(),
        Some("lifetime"),
        "skips the disabled option"
    );

    settle(cx);
    press(cx, "right");
    assert_eq!(
        value(&form, cx).as_deref(),
        Some("monthly"),
        "wraps at the end"
    );

    settle(cx);
    press(cx, "left");
    assert_eq!(value(&form, cx).as_deref(), Some("lifetime"));

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&form, cx).as_deref(), Some("monthly"));

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&form, cx).as_deref(), Some("lifetime"));
}

#[gpui::test]
fn the_group_is_one_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("lifetime"), false);
    let after = form.read_with(cx, |form, _| form.after.clone());

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "up");
    assert_eq!(
        value(&form, cx).as_deref(),
        Some("yearly"),
        "entered on the chosen option"
    );

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window), "one Tab leaves the group");
    });
}

#[gpui::test]
fn disabled_group_ignores_clicks_and_keys(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("monthly"), true);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.simulate_click(point(px(40.0), px(46.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window), "Tab skips the group");
    });

    assert_eq!(value(&form, cx).as_deref(), Some("monthly"));
}

fn lock(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) {
    form.update(cx, |form, cx| {
        form.locked = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn locked_group_keeps_the_choice_and_focus_but_reports_no_change(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("monthly"), false);

    lock(&form, cx);
    cx.simulate_click(point(px(40.0), px(46.0)), Modifiers::default());
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(
            window.focused(cx).is_some(),
            "a locked group is still a tab stop"
        );
    });
    press(cx, "right");
    press(cx, "space");

    assert_eq!(value(&form, cx).as_deref(), Some("monthly"));
}

#[gpui::test]
fn the_description_is_part_of_the_option(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, Some("monthly"), false);

    cx.simulate_click(point(px(40.0), px(130.0)), Modifiers::default());

    assert_eq!(value(&form, cx).as_deref(), Some("lifetime"));
}
