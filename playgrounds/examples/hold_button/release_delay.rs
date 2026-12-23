use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ActionTone, HoldButton, IconName, tokens};

struct Recorder {
    is_recording: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Recorder {
        is_recording: false,
    })
    .into()
}

impl Render for Recorder {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let state = if self.is_recording {
            "Recording"
        } else {
            "Stopped"
        };

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_2)
            .child(
                HoldButton::new("record", "Record")
                    .icon(IconName::FiberManualRecord)
                    .release_delay(600.0)
                    .tone(ActionTone::Danger)
                    .pressed(self.is_recording)
                    .on_pressed_change(move |pressed, _, _, cx| {
                        view.update(cx, |recorder, cx| {
                            recorder.is_recording = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(state)
    }
}
