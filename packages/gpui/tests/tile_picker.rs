use gpui::{
    Context, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke,
    Modifiers, Render, SharedString, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, IconName, Theme, TileItem, TilePicker};

struct Form {
    after: FocusHandle,
    before: FocusHandle,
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
