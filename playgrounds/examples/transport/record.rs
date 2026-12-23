use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Transport, TransportControl, tokens};

struct Record {
    playing: bool,
    recording: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Record {
        playing: false,
        recording: false,
    })
    .into()
}

impl Render for Record {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_playing, on_recording) = (cx.entity(), cx.entity());
        let transport = Transport::new("recorder")
            .label("Recorder")
            .controls([TransportControl::Record])
            .playing(self.playing)
            .recording(self.recording)
            .on_playing_change(move |playing, _, cx| {
                on_playing.update(cx, |page, cx| {
                    page.playing = playing;
                    cx.notify();
                })
            })
            .on_recording_change(move |recording, _, cx| {
                on_recording.update(cx, |page, cx| {
                    page.recording = recording;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .child(transport)
            .child(if self.recording {
                "Recording"
            } else {
                "Ready to record"
            })
    }
}
