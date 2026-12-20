use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Button, Density, Group, Theme};

struct View {
    clicks: Vec<&'static str>,
}

impl View {
    fn button(&self, id: &'static str, cx: &mut Context<Self>) -> Button {
        let view = cx.entity();

        Button::new(id, id)
            .on_click(move |_, _, cx| view.update(cx, |view, _| view.clicks.push(id)))
    }
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .child(self.button("before", cx))
            .child(
                Group::new("group")
                    .child(self.button("one", cx))
                    .child(self.button("two", cx))
                    .child(self.button("three", cx)),
            )
            .child(self.button("after", cx))
    }
}

#[gpui::test]
fn tab_follows_the_reading_order_while_a_button_has_focus_or_hover(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View { clicks: Vec::new() });

    cx.simulate_mouse_move(point(px(20.0), px(54.0)), None, Modifiers::default());

    for _ in 0..5 {
        cx.update(|window, cx| {
            window.focus_next(cx);
            window.draw(cx).clear(cx);
        });

        let keystroke = Keystroke::parse("enter").unwrap();

        cx.simulate_event(KeyDownEvent {
            keystroke: keystroke.clone(),
            is_held: false,
            prefer_character_input: false,
        });
        cx.simulate_event(KeyUpEvent { keystroke });
    }

    let clicks = view.read_with(cx, |view, _| view.clicks.clone());

    assert_eq!(clicks, ["before", "one", "two", "three", "after"]);
}
