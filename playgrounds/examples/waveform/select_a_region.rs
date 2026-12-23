use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, Waveform, WaveformSelection, tokens};

/// Sample peaks, precomputed once per file.
fn peaks() -> impl Iterator<Item = f32> {
    (0..600).map(|index| {
        let index = index as f32;

        0.1 + 0.8 * ((index * 0.21).sin() * (index * 0.029).sin()).abs()
    })
}

struct SelectARegion {
    peaks: Vec<f32>,
    selection: Option<WaveformSelection>,
    time: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SelectARegion {
        peaks: peaks().collect(),
        selection: Some(WaveformSelection {
            start: 96.0,
            end: 131.0,
        }),
        time: 96.0,
    })
    .into()
}

impl Render for SelectARegion {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_time, on_selection, on_clear) = (cx.entity(), cx.entity(), cx.entity());
        let waveform = Waveform::new("episode", 252.0)
            .label("Episode 42")
            .peaks(self.peaks.iter().copied())
            .selectable(true)
            .selection(self.selection)
            .value(self.time)
            .on_value_change(move |time, _, cx| {
                on_time.update(cx, |page, cx| {
                    page.time = time;
                    cx.notify();
                })
            })
            .on_selection_change(move |selection, _, cx| {
                on_selection.update(cx, |page, cx| {
                    page.selection = selection;
                    cx.notify();
                })
            });
        let clear = Button::new("clear", "Clear selection")
            .disabled(self.selection.is_none())
            .on_click(move |_, _, cx| {
                on_clear.update(cx, |page, cx| {
                    page.selection = None;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_2)
            .w_full()
            .max_w(px(640.0))
            .child(waveform)
            .child(clear)
    }
}
