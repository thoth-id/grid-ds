use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{ChannelStrip, InputState, MeterValue};

const LABEL: &str = "Voice";

const LEVELS: &[(&str, Option<MeterValue>)] = &[
    ("none", None),
    ("mono", Some(MeterValue::Mono(-18.0))),
    ("stereo", Some(MeterValue::Stereo(-14.0, -20.0))),
];

const LENGTHS: &[(&str, f32)] = &[("120", 120.0), ("160", 160.0), ("220", 220.0)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    length: f32,
    level: Option<MeterValue>,
    muted: bool,
    pan: f32,
    solo: bool,
    volume: f32,
}

const INITIAL: Values = Values {
    disabled: false,
    length: 160.0,
    level: Some(MeterValue::Stereo(-14.0, -20.0)),
    muted: false,
    pan: 0.0,
    solo: false,
    volume: 0.0,
};

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a strip with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["ChannelStrip"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if values.length != 160.0 {
        call(format!(".length({:?})", values.length));
    }

    if let Some(level) = values.level {
        names.push("MeterValue");
        call(format!(".level(MeterValue::{level:?})"));
    }

    if values.muted {
        call(".muted(true)".to_string());
    }

    if values.solo {
        call(".solo(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    for name in ["muted", "pan", "solo", "volume"] {
        call(format!(
            ".on_{name}_change(|{name}, _, cx| {{\n        // Keep `{name}` and pass it to `.{name}(..)`.\n    }})"
        ));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nChannelStrip::new(\"channel\", {label:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let text = self.label.read(cx).value();
        let label: SharedString = if text.is_empty() {
            LABEL.into()
        } else {
            text.clone()
        };
        let (on_muted, on_pan) = (cx.entity(), cx.entity());
        let (on_solo, on_volume) = (cx.entity(), cx.entity());
        let strip = ChannelStrip::new("playground-strip", label.clone())
            .length(values.length)
            .muted(values.muted)
            .pan(values.pan)
            .solo(values.solo)
            .volume(values.volume)
            .disabled(values.disabled)
            .on_muted_change(move |muted, _, cx| {
                on_muted.update(cx, |view, cx| {
                    view.values.muted = muted;
                    cx.notify();
                })
            })
            .on_pan_change(move |pan, _, cx| {
                on_pan.update(cx, |view, cx| {
                    view.values.pan = pan;
                    cx.notify();
                })
            })
            .on_solo_change(move |solo, _, cx| {
                on_solo.update(cx, |view, cx| {
                    view.values.solo = solo;
                    cx.notify();
                })
            })
            .on_volume_change(move |volume, _, cx| {
                on_volume.update(cx, |view, cx| {
                    view.values.volume = volume;
                    cx.notify();
                })
            });
        let strip = match values.level {
            Some(level) => strip.level(level),
            None => strip,
        };
        let props = vec![
            playground::segmented(
                "level",
                LEVELS,
                values.level,
                |view: &mut Self, value| view.values.level = value,
                cx,
            ),
            playground::segmented(
                "length",
                LENGTHS,
                values.length,
                |view: &mut Self, value| view.values.length = value,
                cx,
            ),
            playground::switch(
                "muted",
                values.muted,
                false,
                |view: &mut Self, value| view.values.muted = value,
                cx,
            ),
            playground::switch(
                "solo",
                values.solo,
                false,
                |view: &mut Self, value| view.values.solo = value,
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
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || text != LABEL;

        playground::frame(
            "channel-strip-playground",
            strip,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            code(&values, &label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(
            &Values {
                level: None,
                ..INITIAL
            },
            LABEL,
        );

        assert!(code.starts_with("use grid_gpui::ChannelStrip;"));
        assert!(!code.contains(".length("));
        assert!(!code.contains("\n    .muted("));
        assert!(!code.contains(".level("));
    }

    #[test]
    fn a_level_imports_its_type() {
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::{ChannelStrip, MeterValue};"));
        assert!(code.contains(".level(MeterValue::Stereo(-14.0, -20.0))"));

        for name in ["muted", "pan", "solo", "volume"] {
            assert!(code.contains(&format!(".on_{name}_change(")));
        }
    }
}
