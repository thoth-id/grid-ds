use gpui::{
    Context, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext, Window, div, point,
    prelude::*, px,
};
use grid_gpui::{Appearance, Density, Meter, Theme};

struct View {
    level: f32,
    resets: usize,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            Meter::new("level")
                .value(self.level)
                .clip(true)
                .on_clip_reset(move |_, cx| view.update(cx, |view, _| view.resets += 1)),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View {
        level: 0.0,
        resets: 0,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, cx)
}

#[gpui::test]
fn clicking_the_clip_lamp_reports_a_reset(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.simulate_click(point(px(4.0), px(3.0)), Modifiers::default());

    assert_eq!(view.read_with(cx, |view, _| view.resets), 1);
}
