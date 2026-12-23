use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    Button, Meter, MeterUnit, MeterValue, Orientation, PeakStyle, Size, tokens,
};
use std::time::Instant;

const ORIENTATIONS: &[(&str, Orientation)] = &[
    ("vertical", Orientation::Vertical),
    ("horizontal", Orientation::Horizontal),
];

const CHANNELS: &[(&str, bool)] = &[("mono", false), ("stereo", true)];

const UNITS: &[(&str, MeterUnit)] = &[("db", MeterUnit::Db), ("linear", MeterUnit::Linear)];

const LEVELS: &[(&str, f32)] = &[("-24", -24.0), ("-9", -9.0), ("0", 0.0)];

const STYLES: &[(&str, PeakStyle)] = &[("cell", PeakStyle::Cell), ("tick", PeakStyle::Tick)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    clip: bool,
    labels: bool,
    level: f32,
    orientation: Orientation,
    peak: bool,
    peak_style: PeakStyle,
    stereo: bool,
    unit: MeterUnit,
}

const INITIAL: Values = Values {
    clip: false,
    labels: true,
    level: -9.0,
    orientation: Orientation::Vertical,
    peak: true,
    peak_style: PeakStyle::Cell,
    stereo: true,
    unit: MeterUnit::Db,
};

struct Playground {
    started: Option<Instant>,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        started: None,
        values: INITIAL,
    })
    .into()
}

fn channel(values: &Values, level: f32) -> f32 {
    match values.unit {
        MeterUnit::Db => level,
        MeterUnit::Linear => ((level + 60.0) / 60.0 * 100.0).round() / 100.0,
    }
}

/// Returns the level at a step of the sample data. Step 0 is the level of the control.
fn value(values: &Values, step: f32) -> MeterValue {
    let moved = |index: f32| {
        if step == 0.0 {
            values.level
        } else {
            (values.level - 12.0 + 12.0 * (step * 0.4 + index * 2.0).sin())
                .round()
                .min(0.0)
        }
    };

    if values.stereo {
        MeterValue::Stereo(
            channel(values, moved(0.0)),
            channel(values, moved(1.0) - 3.0),
        )
    } else {
        MeterValue::Mono(channel(values, moved(0.0)))
    }
}

/// Returns the code of a meter with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Meter"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    call(".label(\"Mic level\")".to_string());

    if values.unit == MeterUnit::Linear {
        names.push("MeterUnit");
        call(".unit(MeterUnit::Linear)".to_string());
    }

    if values.stereo {
        names.push("MeterValue");
    }

    if values.orientation == Orientation::Horizontal {
        names.push("Orientation");
        call(".orientation(Orientation::Horizontal)".to_string());
    }

    if values.peak && values.peak_style == PeakStyle::Tick {
        names.push("PeakStyle");
        call(".peak_style(PeakStyle::Tick)".to_string());
    }

    if !values.peak {
        call(".peak(false)".to_string());
    }

    if values.clip {
        call(".clip(true)".to_string());
    }

    if values.stereo && values.labels {
        call(".labels(true)".to_string());
    }

    match value(values, 0.0) {
        MeterValue::Mono(level) => call(format!(".value({level:?})")),
        level => call(format!(".value(MeterValue::{level:?})")),
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nMeter::new(\"mic\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        // A new id forgets the peak and the clip of the meter before.
        let id = format!("meter-{}-{:?}-{}", values.level, values.unit, values.clip);
        let meter = Meter::new(gpui::SharedString::from(id))
            .label("Mic level")
            .unit(values.unit)
            .orientation(values.orientation)
            .peak(values.peak)
            .peak_style(values.peak_style)
            .clip(values.clip)
            .labels(values.stereo && values.labels);
        let meter = match self.started {
            Some(started) => meter.source(move || {
                value(&values, 1.0 + (started.elapsed().as_millis() / 80) as f32)
            }),
            None => meter.value(value(&values, 0.0)),
        };
        let text = if self.started.is_some() {
            "Stop sample levels"
        } else {
            "Play sample levels"
        };
        let toggle = Button::new("playground-levels", text)
            .size(Size::Sm)
            .on_click(move |_, _, cx| {
                view.update(cx, |view, cx| {
                    view.started = match view.started {
                        Some(_) => None,
                        None => Some(Instant::now()),
                    };
                    cx.notify();
                })
            });
        let preview = div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .child(meter)
            .child(toggle);
        let props = vec![
            playground::segmented(
                "orientation",
                ORIENTATIONS,
                values.orientation,
                |view: &mut Self, value| view.values.orientation = value,
                cx,
            ),
            playground::segmented(
                "channels",
                CHANNELS,
                values.stereo,
                |view: &mut Self, value| view.values.stereo = value,
                cx,
            ),
            playground::segmented(
                "unit",
                UNITS,
                values.unit,
                |view: &mut Self, value| view.values.unit = value,
                cx,
            ),
            playground::segmented(
                "level",
                LEVELS,
                values.level,
                |view: &mut Self, value| view.values.level = value,
                cx,
            ),
            playground::switch(
                "peak",
                values.peak,
                false,
                |view: &mut Self, value| view.values.peak = value,
                cx,
            ),
            playground::segmented(
                "peak_style",
                STYLES,
                values.peak_style,
                |view: &mut Self, value| view.values.peak_style = value,
                cx,
            ),
            playground::switch(
                "clip",
                values.clip,
                false,
                |view: &mut Self, value| view.values.clip = value,
                cx,
            ),
            playground::switch(
                "labels",
                values.labels,
                !values.stereo,
                |view: &mut Self, value| view.values.labels = value,
                cx,
            ),
        ];

        playground::frame(
            "meter-playground",
            preview,
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.started = None;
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
    fn a_mono_meter_leaves_the_labels_and_the_defaults_out() {
        let code = code(&Values {
            stereo: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::Meter;"));
        assert!(!code.contains(".labels("));
        assert!(!code.contains(".peak"));
        assert!(code.contains(".value(-9.0)"));
    }

    #[test]
    fn a_stereo_meter_imports_its_types() {
        let code = code(&Values {
            peak_style: PeakStyle::Tick,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Meter, MeterValue, PeakStyle};"));
        assert!(code.contains(".value(MeterValue::Stereo(-9.0, -12.0))"));
    }
}
