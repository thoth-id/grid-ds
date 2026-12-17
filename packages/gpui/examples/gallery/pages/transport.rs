use super::bar_chart::caption;
use super::knob::{Bench, bench};
use gpui::{AnyView, App, Div, Entity, Window, div, prelude::*};
use grid_gpui::{Size, Transport, TransportControl, tokens};
use std::sync::OnceLock;
use std::time::Instant;

fn now() -> f32 {
    static START: OnceLock<Instant> = OnceLock::new();

    START.get_or_init(Instant::now).elapsed().as_secs_f32()
}

fn labelled(text: &'static str, transport: Transport, cx: &App) -> Div {
    div().child(caption(text, cx)).child(transport)
}

/// Moves the playhead to a second, and counts the time that passes from now on.
fn restart(page: &Entity<Bench>) -> impl Fn(f32, &mut Window, &mut App) + 'static {
    let (base, started) = (Bench::store(page, "base"), Bench::store(page, "started"));

    move |to, window, cx| {
        base(to, window, cx);
        started(now(), window, cx);
    }
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, cx| {
            let is_playing = page.flag("playing", false);
            let base = page.number("base", 83.25);
            let time = if is_playing {
                window.request_animation_frame();
                base + now() - page.number("started", 0.0)
            } else {
                base
            };
            let (play, stop, back, forward) = (
                restart(handle),
                restart(handle),
                restart(handle),
                restart(handle),
            );
            let (set_playing, stop_playing) = (
                Bench::store_flag(handle, "playing"),
                Bench::store_flag(handle, "playing"),
            );

            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_6)
                .child(labelled(
                    "Full, press Space with focus inside to play or pause",
                    Transport::new("full")
                        .playing(is_playing)
                        .recording(page.flag("recording", false))
                        .time(time)
                        .duration(252.0)
                        .on_playing_change(move |playing, window, cx| {
                            play(time, window, cx);
                            set_playing(playing, window, cx);
                        })
                        .on_stop(move |window, cx| {
                            stop(0.0, window, cx);
                            stop_playing(false, window, cx);
                        })
                        .on_back(move |window, cx| back((time - 5.0).max(0.0), window, cx))
                        .on_forward(move |window, cx| forward(time + 5.0, window, cx))
                        .on_recording_change(Bench::store_flag(handle, "recording")),
                    cx,
                ))
                .child(
                    div()
                        .flex()
                        .flex_wrap()
                        .gap(tokens::SPACE_6)
                        .child(labelled(
                            "Compact, no time",
                            Transport::new("compact")
                                .size(Size::Sm)
                                .controls([TransportControl::Loop])
                                .looping(page.flag("loop", true))
                                .on_loop_change(Bench::store_flag(handle, "loop")),
                            cx,
                        ))
                        .child(labelled(
                            "Recording (armed), danger only here",
                            Transport::new("recording")
                                .recording(true)
                                .playing(true)
                                .time(12.5)
                                .label("Recording transport"),
                            cx,
                        ))
                        .child(labelled(
                            "Disabled",
                            Transport::new("disabled").disabled(true).time(0.0),
                            cx,
                        )),
                )
        },
        cx,
    )
}
