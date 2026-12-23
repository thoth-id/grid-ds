use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Button, Meter, MeterValue, tokens};
use std::time::Instant;

/// Sample levels in dB, in place of the audio of an app.
fn level(step: f32, channel: f32) -> f32 {
    (-18.0 + 12.0 * (step * 0.45 + channel * 2.0).sin() + 5.0 * (step * 1.7 + channel).sin())
        .round()
}

fn levels(step: f32) -> MeterValue {
    MeterValue::Stereo(level(step, 0.0), level(step, 1.0))
}

struct LiveLevels {
    started: Option<Instant>,
    step: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LiveLevels {
        started: None,
        step: 0.0,
    })
    .into()
}

impl Render for LiveLevels {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let step = self.step;
        let meter = Meter::new("master").label("Master level").labels(true);
        let meter = match self.started {
            // A source is read on every frame, only while the meter is on screen.
            Some(started) => meter.source(move || {
                levels(step + (started.elapsed().as_millis() / 80) as f32)
            }),
            None => meter.value(levels(step)),
        };
        let text = if self.started.is_some() { "Stop" } else { "Start" };
        let toggle = Button::new("toggle", text).on_click(move |_, _, cx| {
            view.update(cx, |page, cx| {
                match page.started.take() {
                    Some(started) => page.step += (started.elapsed().as_millis() / 80) as f32,
                    None => page.started = Some(Instant::now()),
                }

                cx.notify();
            })
        });

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .child(meter)
            .child(toggle)
    }
}
