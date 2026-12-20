use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputSwitch, Theme};

struct Form {
    changes: Vec<bool>,
    checked: bool,
    disabled: bool,
    locked: bool,
}

impl Render for Form {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            InputSwitch::new("notifications")
                .label("Notifications")
                .checked(self.checked)
                .disabled(self.disabled)
                .locked(self.locked)
                .on_checked_change({
                    let form = cx.entity();

                    move |checked, _, cx| {
                        form.update(cx, |form, cx| {
                            form.changes.push(checked);
                            form.checked = checked;
                            cx.notify();
                        })
                    }
                }),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    checked: bool,
    disabled: bool,
) -> (gpui::Entity<Form>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| Form {
        changes: Vec::new(),
        checked,
        disabled,
        locked: false,
    })
}

fn click(cx: &mut VisualTestContext) {
    cx.simulate_click(point(px(60.0), px(12.0)), Modifiers::default());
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

fn changes(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) -> Vec<bool> {
    form.read_with(cx, |form, _| form.changes.clone())
}

#[gpui::test]
fn clicking_the_label_toggles_the_switch(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, false);

    click(cx);
    click(cx);

    assert_eq!(changes(&form, cx), vec![true, false]);
}

#[gpui::test]
fn tab_reaches_the_switch_and_space_toggles_it(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(changes(&form, cx), vec![true]);
}

#[gpui::test]
fn disabled_ignores_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true, true);

    click(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });

    assert_eq!(changes(&form, cx), Vec::<bool>::new());
}

fn lock(form: &gpui::Entity<Form>, cx: &mut VisualTestContext) {
    form.update(cx, |form, cx| {
        form.locked = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn locked_keeps_the_value_and_focus_but_reports_no_change(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true, false);

    lock(&form, cx);
    click(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(
            window.focused(cx).is_some(),
            "a locked switch is still a tab stop"
        );
    });
    press(cx, "space");

    assert_eq!(changes(&form, cx), Vec::<bool>::new());
}
