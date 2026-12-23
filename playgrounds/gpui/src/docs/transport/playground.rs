use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Size, Transport, TransportControl};

/// The time the readout starts at, and the length of the recording, in seconds.
const TIME: f32 = 83.4;
const DURATION: f32 = 252.0;

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

const CONTROLS: &[(&str, &[TransportControl])] = &[
    (
        "all",
        &[
            TransportControl::Back,
            TransportControl::Record,
            TransportControl::Forward,
            TransportControl::Loop,
        ],
    ),
    (
        "no record",
        &[
            TransportControl::Back,
            TransportControl::Forward,
            TransportControl::Loop,
        ],
    ),
    ("none", &[]),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    controls: &'static [TransportControl],
    disabled: bool,
    size: Size,
    time: bool,
}

const INITIAL: Values = Values {
    controls: CONTROLS[0].1,
    disabled: false,
    size: Size::Md,
    time: true,
};

/// What the buttons hold.
#[derive(Clone, Copy, Default, PartialEq)]
struct Switches {
    looping: bool,
    /// Where Back and Forward left the time, when they were pressed.
    moved_to: Option<f32>,
    playing: bool,
    recording: bool,
}

impl Switches {
    fn time(&self) -> f32 {
        self.moved_to.unwrap_or(TIME)
    }

    fn skip(&mut self, seconds: f32) {
        self.moved_to = Some((self.time() + seconds).clamp(0.0, DURATION));
    }
}

struct Playground {
    switches: Switches,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        switches: Switches::default(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a transport with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    names.push("Transport");

    if values.controls != INITIAL.controls {
        let controls: Vec<String> = values
            .controls
            .iter()
            .map(|control| format!("\n        TransportControl::{control:?},"))
            .collect();

        if controls.is_empty() {
            call(".controls([])".to_string());
        } else {
            names.push("TransportControl");
            call(format!(".controls([{}\n    ])", controls.concat()));
        }
    }

    if values.time {
        call(format!(".time({TIME:?})"));
        call(format!(".duration({DURATION:?})"));
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    for (control, name, value) in [
        (None, "playing", "playing"),
        (Some(TransportControl::Record), "recording", "recording"),
        (Some(TransportControl::Loop), "loop", "looping"),
    ] {
        if control.is_none_or(|control| values.controls.contains(&control)) {
            call(format!(
                ".on_{name}_change(|{value}, _, cx| {{\n        // Keep `{value}` and pass it to `.{value}(..)`.\n    }})"
            ));
        }
    }

    for (control, name, way) in [
        (TransportControl::Back, "back", "back"),
        (TransportControl::Forward, "forward", "forward"),
    ] {
        if values.controls.contains(&control) {
            call(format!(
                ".on_{name}(|_, cx| {{\n        // Move your audio {way}.\n    }})"
            ));
        }
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nTransport::new(\"player\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let switches = self.switches;
        let (on_loop, on_playing, on_recording) = (cx.entity(), cx.entity(), cx.entity());
        let (on_back, on_forward) = (cx.entity(), cx.entity());
        let transport = Transport::new("playground-transport")
            .size(values.size)
            .controls(values.controls.iter().copied())
            .disabled(values.disabled)
            .looping(switches.looping)
            .playing(switches.playing)
            .recording(switches.recording)
            .on_back(move |_, cx| {
                on_back.update(cx, |view, cx| {
                    view.switches.skip(-5.0);
                    cx.notify();
                })
            })
            .on_forward(move |_, cx| {
                on_forward.update(cx, |view, cx| {
                    view.switches.skip(5.0);
                    cx.notify();
                })
            })
            .on_loop_change(move |looping, _, cx| {
                on_loop.update(cx, |view, cx| {
                    view.switches.looping = looping;
                    cx.notify();
                })
            })
            .on_playing_change(move |playing, _, cx| {
                on_playing.update(cx, |view, cx| {
                    view.switches.playing = playing;
                    cx.notify();
                })
            })
            .on_recording_change(move |recording, _, cx| {
                on_recording.update(cx, |view, cx| {
                    view.switches.recording = recording;
                    cx.notify();
                })
            });
        let transport = if values.time {
            transport.time(switches.time()).duration(DURATION)
        } else {
            transport
        };
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::select(
                "controls",
                CONTROLS,
                values.controls,
                |view: &mut Self, value| view.values.controls = value,
                cx,
            ),
            playground::switch(
                "time",
                values.time,
                false,
                |view: &mut Self, value| view.values.time = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let is_changed = values != INITIAL || switches != Switches::default();

        playground::frame(
            "transport-playground",
            div().child(transport),
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.switches = Switches::default();
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values {
            time: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::Transport;"));
        assert!(!code.contains(".controls("));
        assert!(!code.contains(".size("));
        assert!(!code.contains(".time("));
    }

    #[test]
    fn a_list_of_controls_imports_its_type() {
        let code = code(&Values {
            controls: CONTROLS[1].1,
            size: Size::Lg,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Size, Transport, TransportControl};"));
        assert!(code.contains("TransportControl::Loop,"));
        assert!(code.contains(".on_loop_change("));
        assert!(code.contains(".on_back("));
        assert!(code.contains(".on_forward("));
        assert!(!code.contains(".on_recording_change("));
    }
}
