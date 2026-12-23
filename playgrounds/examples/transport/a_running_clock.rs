use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window};
use grid_gpui::{Transport, TransportControl};
use std::time::Instant;

const DURATION: f32 = 252.0;

struct ARunningClock {
    looping: bool,
    /// Where the take was when it last started or stopped, in seconds.
    time: f32,
    started: Option<Instant>,
}

impl ARunningClock {
    fn now(&self) -> f32 {
        self.time + self.started.map_or(0.0, |started| started.elapsed().as_secs_f32())
    }

    fn seek(&mut self, time: f32) {
        self.time = time.clamp(0.0, DURATION);
        self.started = self.started.map(|_| Instant::now());
    }
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ARunningClock {
        looping: false,
        time: 83.4,
        started: None,
    })
    .into()
}

/// Returns a handler that changes the player.
fn change(
    view: &Entity<ARunningClock>,
    apply: fn(&mut ARunningClock),
) -> impl Fn(&mut Window, &mut App) + 'static {
    let view = view.clone();

    move |_, cx| {
        view.update(cx, |page, cx| {
            apply(page);
            cx.notify();
        })
    }
}

impl Render for ARunningClock {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        if self.now() >= DURATION && self.started.is_some() {
            if self.looping {
                self.seek(0.0);
            } else {
                self.time = DURATION;
                self.started = None;
            }
        }

        // Frames are asked for only while it plays and is on screen.
        if self.started.is_some() {
            window.request_animation_frame();
        }

        let view = cx.entity();
        let (on_loop, on_playing) = (view.clone(), view.clone());

        Transport::new("episode")
            .label("Episode 42")
            .controls([
                TransportControl::Back,
                TransportControl::Forward,
                TransportControl::Loop,
            ])
            .duration(DURATION)
            .time(self.now().min(DURATION))
            .looping(self.looping)
            .playing(self.started.is_some())
            .on_back(change(&view, |page| page.seek(page.now() - 5.0)))
            .on_forward(change(&view, |page| page.seek(page.now() + 5.0)))
            .on_stop(change(&view, |page| page.seek(0.0)))
            .on_loop_change(move |looping, _, cx| {
                on_loop.update(cx, |page, cx| {
                    page.looping = looping;
                    cx.notify();
                })
            })
            .on_playing_change(move |playing, _, cx| {
                on_playing.update(cx, |page, cx| {
                    page.time = page.now().min(DURATION);
                    page.started = playing.then(Instant::now);
                    cx.notify();
                })
            })
    }
}
