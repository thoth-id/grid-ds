use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, Spectrum, tokens};
use std::time::Instant;

/// Sample bins in dB, in place of the audio of an app.
fn bins(step: f32) -> Vec<f32> {
    (0..512)
        .map(|index| {
            let frequency = (index as f32 + 0.5) * 24000.0 / 512.0;
            let formant = |centre: f32| (-5.0 * (frequency / centre).log2().powi(2)).exp();
            let low = formant(200.0 + 40.0 * (step * 0.3).sin());
            let high = formant(1500.0 + 900.0 * (step * 0.17).sin());

            -16.0 - 20.0 * (1.0 + frequency / 200.0).log10() + 16.0 * low + 12.0 * high
        })
        .collect()
}

struct MovingWithTheSound {
    started: Option<Instant>,
    step: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| MovingWithTheSound {
        started: None,
        step: 0.0,
    })
    .into()
}

impl Render for MovingWithTheSound {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let step = self.step;
        let spectrum = Spectrum::new("master").label("Master bus");
        let spectrum = match self.started {
            // A source is read on every frame, only while the spectrum is on screen.
            Some(started) => spectrum
                .source(move || bins(step + (started.elapsed().as_millis() / 80) as f32)),
            None => spectrum.bins(bins(step)),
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
            .items_start()
            .gap(tokens::SPACE_2)
            .w_full()
            .max_w(px(560.0))
            .child(spectrum)
            .child(toggle)
    }
}
