use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*,
};
use grid_gpui::{Appearance, Density, Theme, Transport};

#[derive(Default)]
struct View {
    events: Vec<&'static str>,
    playing: bool,
    recording: bool,
    disabled: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (play, record, stop, back) = (cx.entity(), cx.entity(), cx.entity(), cx.entity());

        div().size_full().child(
            Transport::new("transport")
                .playing(self.playing)
                .recording(self.recording)
                .disabled(self.disabled)
                .time(12.5)
                .on_playing_change(move |playing, _, cx| {
                    play.update(cx, |view, cx| {
                        view.events.push(if playing { "play" } else { "pause" });
                        view.playing = playing;
                        cx.notify();
                    })
                })
                .on_recording_change(move |recording, _, cx| {
                    record.update(cx, |view, cx| {
                        view.events.push(if recording { "arm" } else { "disarm" });
                        view.recording = recording;
                        cx.notify();
                    })
                })
                .on_stop(move |_, cx| {
                    stop.update(cx, |view, _| view.events.push("stop"));
                })
                .on_back(move |_, cx| {
                    back.update(cx, |view, _| view.events.push("back"));
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, disabled: bool) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View {
        disabled,
        ..View::default()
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

fn events(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<&'static str> {
    view.read_with(cx, |view, _| view.events.clone())
}

fn next(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
}

#[gpui::test]
fn space_on_the_play_button_switches_between_play_and_pause(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    next(cx);
    next(cx);
    press(cx, "space");
    press(cx, "space");

    assert_eq!(events(&view, cx), ["play", "pause"]);
}

#[gpui::test]
fn play_stop_and_record_report_in_order_with_the_keyboard(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    next(cx);
    next(cx);
    press(cx, "enter");
    next(cx);
    press(cx, "enter");
    next(cx);
    press(cx, "enter");

    assert_eq!(events(&view, cx), ["play", "pause", "stop", "arm"]);
}

#[gpui::test]
fn a_stop_while_recording_and_playing_reports_all_three_in_order(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    view.update(cx, |view, cx| {
        view.playing = true;
        view.recording = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    next(cx);
    next(cx);
    next(cx);
    press(cx, "enter");

    assert_eq!(events(&view, cx), ["disarm", "pause", "stop"]);
}

#[gpui::test]
fn disabled_buttons_ignore_keys_and_are_not_tab_stops(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });
    press(cx, "space");

    assert!(events(&view, cx).is_empty());
}
