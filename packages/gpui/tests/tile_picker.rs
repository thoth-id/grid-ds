use gpui::{
    AppContext, Context, Entity, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, FieldValue, FormField, FormState, IconName, Theme, TileItem, TilePicker,
};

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
                TilePicker::new("sources")
                    .label("Sources")
                    .columns(2)
                    .disabled(self.disabled)
                    .locked(self.locked)
                    .multiple(self.multiple)
                    .items([
                        TileItem::new("a", "A").icon(IconName::Home),
                        TileItem::new("b", "B").icon(IconName::Home),
                        TileItem::new("c", "C").icon(IconName::Home).disabled(true),
                        TileItem::new("d", "D").icon(IconName::Home),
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
            disabled: false,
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

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_click(point(px(x), px(y)), Modifiers::default());
}

#[gpui::test]
fn a_click_chooses_one_tile_and_a_disabled_one_ignores_it(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["a"]);

    click(cx, 300.0, 40.0);
    assert_eq!(value(&form, cx), ["b"]);

    click(cx, 100.0, 300.0);
    assert_eq!(value(&form, cx), ["b"], "the third tile is disabled");
}

#[gpui::test]
fn arrows_move_over_the_grid_and_choose(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["a"]);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&form, cx), ["b"]);

    settle(cx);
    press(cx, "down");
    assert_eq!(
        value(&form, cx),
        ["d"],
        "the tile below is disabled, so the nearest one is next"
    );

    settle(cx);
    press(cx, "home");
    assert_eq!(value(&form, cx), ["a"]);

    settle(cx);
    press(cx, "end");
    assert_eq!(value(&form, cx), ["d"]);

    settle(cx);
    press(cx, "up");
    assert_eq!(value(&form, cx), ["b"]);
}

#[gpui::test]
fn the_picker_is_one_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["d"]);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "left");
    assert_eq!(
        value(&form, cx),
        ["b"],
        "entered on the chosen tile, left skips the disabled one"
    );

    settle(cx);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
}

#[gpui::test]
fn multiple_tiles_toggle_and_arrows_only_move(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, true, &["a"]);

    click(cx, 300.0, 40.0);
    assert_eq!(value(&form, cx), ["a", "b"]);

    click(cx, 100.0, 40.0);
    assert_eq!(value(&form, cx), ["b"]);

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&form, cx), ["b"], "moving does not change the choice");

    press(cx, "space");
    assert_eq!(
        value(&form, cx),
        ["b", "d"],
        "space chooses the tile that took focus"
    );
}

#[gpui::test]
fn a_disabled_picker_ignores_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["a"]);

    form.update(cx, |form, cx| {
        form.disabled = true;
        cx.notify();
    });
    settle(cx);
    click(cx, 300.0, 40.0);
    let after = form.read_with(cx, |form, _| form.after.clone());

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(after.is_focused(window));
    });
    assert_eq!(value(&form, cx), ["a"]);
}

#[gpui::test]
fn a_locked_picker_keeps_the_choice_and_the_focus_but_reports_no_change(cx: &mut TestAppContext) {
    let (form, cx) = open(cx, false, &["a"]);

    form.update(cx, |form, cx| {
        form.locked = true;
        cx.notify();
    });
    settle(cx);
    click(cx, 300.0, 40.0);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(
            window.focused(cx).is_some(),
            "a locked picker is still a tab stop"
        );
    });
    press(cx, "right");
    press(cx, "space");

    assert_eq!(value(&form, cx), ["a"]);
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Field {
    Sources,
}

struct Picker {
    form: Entity<FormState<Field>>,
}

impl Render for Picker {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let form = self.form.clone();
        let current = self.form.read_with(cx, |form, cx| match form.value(Field::Sources, cx) {
            Some(FieldValue::Items(items)) => items,
            _ => Vec::new(),
        });

        div().w(px(400.0)).child(
            TilePicker::new("sources")
                .columns(2)
                .multiple(true)
                .items([
                    TileItem::new("a", "A").icon(IconName::Home),
                    TileItem::new("b", "B").icon(IconName::Home),
                ])
                .value(current)
                .on_value_change(move |value, window, cx| {
                    form.update(cx, |form, cx| {
                        form.set_value(Field::Sources, value.to_vec(), window, cx)
                    })
                }),
        )
    }
}

#[gpui::test]
fn the_form_takes_the_chosen_values_and_requires_one(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (picker, cx) = cx.add_window_view(|window, cx| Picker {
        form: cx.new(|cx| {
            FormState::new().field(
                FormField::value(Field::Sources, Vec::<SharedString>::new())
                    .label("Sources")
                    .required(true),
                window,
                cx,
            )
        }),
    });
    let form = picker.read_with(cx, |picker, _| picker.form.clone());
    let error = |cx: &mut VisualTestContext| form.read_with(cx, |form, cx| form.error(Field::Sources, cx));

    click(cx, 100.0, 40.0);
    assert_eq!(
        form.read_with(cx, |form, cx| form.value(Field::Sources, cx)),
        Some(FieldValue::Items(vec!["a".into()]))
    );
    assert_eq!(error(cx), None);

    settle(cx);
    click(cx, 100.0, 40.0);
    assert!(error(cx).is_some(), "an empty choice fails `required`");
}
