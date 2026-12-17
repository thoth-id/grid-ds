use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*,
};
use grid_gpui::{Appearance, ChannelStrip, Density, Theme};

#[derive(Default)]
struct View {
    muted: bool,
    pan: f32,
    solo: bool,
    volume: f32,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (pan, volume, muted, solo) = (cx.entity(), cx.entity(), cx.entity(), cx.entity());

        div().size_full().child(
            ChannelStrip::new("violao", "Violão")
                .level([-20.0, -18.0])
                .pan(self.pan)
                .volume(self.volume)
                .muted(self.muted)
                .solo(self.solo)
                .on_pan_change(move |value, _, cx| {
                    pan.update(cx, |view, cx| {
                        view.pan = value;
                        cx.notify();
                    })
                })
                .on_volume_change(move |value, _, cx| {
                    volume.update(cx, |view, cx| {
                        view.volume = value;
                        cx.notify();
                    })
                })
                .on_muted_change(move |value, _, cx| {
                    muted.update(cx, |view, cx| {
                        view.muted = value;
                        cx.notify();
                    })
                })
                .on_solo_change(move |value, _, cx| {
                    solo.update(cx, |view, cx| {
                        view.solo = value;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View::default());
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

fn next(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
}

#[gpui::test]
fn tab_visits_the_pan_the_fader_and_the_two_switches(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    next(cx);
    press(cx, "right");
    assert_eq!(view.read_with(cx, |view, _| view.pan), 1.0);

    next(cx);
    press(cx, "up");
    assert_eq!(view.read_with(cx, |view, _| view.volume), 0.5);

    next(cx);
    press(cx, "space");
    assert!(view.read_with(cx, |view, _| view.muted));

    next(cx);
    press(cx, "space");
    assert!(view.read_with(cx, |view, _| view.solo));
}
