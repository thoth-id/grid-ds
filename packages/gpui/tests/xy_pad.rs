use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, Render, TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, XyPad, XyValue};

/// The pad sits at the top left of the window, 200px wide with a 1px border.
const LEFT: f32 = 1.0;

struct View {
    changes: Vec<XyValue>,
    disabled: bool,
    value: XyValue,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            XyPad::new("pad")
                .value(self.value)
                .disabled(self.disabled)
                .on_value_change(move |value, _, cx| {
                    view.update(cx, |view, cx| {
                        view.changes.push(value);
                        view.value = value;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, disabled: bool) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View {
        changes: Vec::new(),
        disabled,
        value: XyValue { x: 0.0, y: 0.0 },
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, cx)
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

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> XyValue {
    view.read_with(cx, |view, _| view.value)
}

#[gpui::test]
fn arrow_keys_move_one_step_and_shift_moves_ten(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    press(cx, "up");
    assert_eq!(value(&view, cx), XyValue { x: 1.0, y: 1.0 });

    press(cx, "shift-up");
    press(cx, "shift-left");
    assert_eq!(value(&view, cx), XyValue { x: -9.0, y: 11.0 });

    press(cx, "home");
    assert_eq!(value(&view, cx), XyValue { x: 0.0, y: 0.0 });
}

#[gpui::test]
fn a_click_moves_both_axes_to_the_pointer(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.simulate_click(point(px(LEFT + 148.5), px(50.5)), Modifiers::default());

    assert_eq!(value(&view, cx), XyValue { x: 50.0, y: 75.0 });
}

#[gpui::test]
fn dragging_outside_the_pad_clamps_to_its_edges(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let left = Some(MouseButton::Left);
    let modifiers = Modifiers::default();

    cx.simulate_mouse_down(
        point(px(LEFT + 99.0), px(100.0)),
        MouseButton::Left,
        modifiers,
    );

    for step in 1..=4 {
        let step = step as f32;

        cx.simulate_mouse_move(
            point(px(LEFT + 99.0 + step * 300.0), px(100.0 - step * 25.0)),
            left,
            modifiers,
        );
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }

    cx.simulate_mouse_up(
        point(px(LEFT + 1299.0), px(0.0)),
        MouseButton::Left,
        modifiers,
    );

    assert_eq!(value(&view, cx), XyValue { x: 100.0, y: 100.0 });
}

#[gpui::test]
fn a_double_click_resets_to_the_centre_of_the_bottom_edge(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.simulate_click(point(px(LEFT + 148.5), px(50.5)), Modifiers::default());
    cx.simulate_event(MouseDownEvent {
        position: point(px(LEFT + 148.5), px(50.5)),
        modifiers: Modifiers::default(),
        button: MouseButton::Left,
        click_count: 2,
        first_mouse: false,
    });

    assert_eq!(value(&view, cx), XyValue { x: 0.0, y: 0.0 });
}

#[gpui::test]
fn disabled_ignores_keys_and_clicks_and_is_not_a_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
    press(cx, "right");
    cx.simulate_click(point(px(LEFT + 148.5), px(50.5)), Modifiers::default());

    assert!(view.read_with(cx, |view, _| view.changes.is_empty()));
}

#[gpui::test]
fn disabling_during_a_drag_ends_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let left = Some(MouseButton::Left);
    let modifiers = Modifiers::default();
    let redraw = |cx: &mut VisualTestContext| cx.update(|window, cx| window.draw(cx).clear(cx));

    cx.simulate_mouse_down(
        point(px(LEFT + 99.0), px(100.0)),
        MouseButton::Left,
        modifiers,
    );

    for x in [110.0, 120.0, 130.0] {
        cx.simulate_mouse_move(point(px(x), px(100.0)), left, modifiers);
        redraw(cx);
    }

    let held = value(&view, cx);

    assert!(held.x > 10.0, "the drag works while enabled");

    for disabled in [true, false] {
        view.update(cx, |view, cx| {
            view.disabled = disabled;
            cx.notify();
        });
        redraw(cx);
    }

    for x in [150.0, 170.0, 190.0] {
        cx.simulate_mouse_move(point(px(x), px(100.0)), left, modifiers);
        redraw(cx);
    }

    assert_eq!(
        value(&view, cx),
        held,
        "the drag is not back when the pad is enabled again"
    );
}
