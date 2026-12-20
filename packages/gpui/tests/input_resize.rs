use gpui::{
    AppContext, Context, Entity, IntoElement, Modifiers, MouseButton, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, InputState, InputTextArea, Theme};
use std::cell::Cell;
use std::rc::Rc;

#[derive(Default)]
struct Counts {
    first: Rc<Cell<usize>>,
    second: Rc<Cell<usize>>,
}

struct View {
    first: Entity<InputState>,
    second: Entity<InputState>,
    clicks: Rc<Cell<usize>>,
    second_clicks: Rc<Cell<usize>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (clicks, second_clicks) = (self.clicks.clone(), self.second_clicks.clone());

        div()
            .flex()
            .w(px(800.0))
            .child(
                div()
                    .w(px(400.0))
                    .child(InputTextArea::new("first", &self.first))
                    .child(
                        Button::new("below", "Below")
                            .on_click(move |_, _, _| clicks.set(clicks.get() + 1)),
                    ),
            )
            .child(
                div()
                    .w(px(400.0))
                    .child(InputTextArea::new("second", &self.second))
                    .child(
                        Button::new("below-second", "Below")
                            .on_click(move |_, _, _| second_clicks.set(second_clicks.get() + 1)),
                    ),
            )
    }
}

fn open(cx: &mut TestAppContext) -> (Counts, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let counts = Counts::default();
    let (shared, second_shared) = (counts.first.clone(), counts.second.clone());
    let (_, cx) = cx.add_window_view(move |window, cx| View {
        first: cx.new(|cx| InputState::multi_line(window, cx)),
        second: cx.new(|cx| InputState::multi_line(window, cx)),
        clicks: shared,
        second_clicks: second_shared,
    });

    settle(cx);

    (counts, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

#[gpui::test]
fn dragging_the_grip_of_one_text_area_does_not_resize_the_other(cx: &mut TestAppContext) {
    let (counts, cx) = open(cx);
    let modifiers = Modifiers::default();
    let left = Some(MouseButton::Left);
    let first_grip = point(px(392.0), px(90.0));
    let second_grip = point(px(792.0), px(90.0));

    cx.simulate_mouse_down(first_grip, MouseButton::Left, modifiers);
    cx.simulate_mouse_up(first_grip, MouseButton::Left, modifiers);
    settle(cx);

    cx.simulate_mouse_down(second_grip, MouseButton::Left, modifiers);

    for step in 1..=4 {
        cx.simulate_mouse_move(
            point(px(792.0), px(90.0 + 15.0 * step as f32)),
            left,
            modifiers,
        );
        settle(cx);
    }

    cx.simulate_mouse_up(point(px(792.0), px(150.0)), MouseButton::Left, modifiers);
    settle(cx);

    cx.simulate_click(point(px(30.0), px(112.0)), modifiers);
    cx.simulate_click(point(px(430.0), px(112.0)), modifiers);
    cx.simulate_click(point(px(430.0), px(172.0)), modifiers);

    assert_eq!(
        counts.second.get(),
        1,
        "the button under the second text area moved with it"
    );
    assert_eq!(
        counts.first.get(),
        1,
        "the button under the first text area did not move"
    );
}

#[gpui::test]
fn the_button_sits_under_the_first_text_area(cx: &mut TestAppContext) {
    let (counts, cx) = open(cx);

    cx.simulate_click(point(px(30.0), px(112.0)), Modifiers::default());

    assert_eq!(counts.first.get(), 1);
}
