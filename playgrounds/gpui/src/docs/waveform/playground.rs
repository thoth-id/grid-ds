use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Waveform, WaveformFormat, WaveformSelection};

const FORMATS: &[(&str, WaveformFormat)] =
    &[("abs", WaveformFormat::Abs), ("pairs", WaveformFormat::Pairs)];

const HEIGHTS: &[(&str, f32)] = &[("64", 64.0), ("96", 96.0), ("144", 144.0)];

const REGION: WaveformSelection = WaveformSelection {
    start: 96.0,
    end: 131.0,
};

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    format: WaveformFormat,
    height: f32,
    selectable: bool,
    show_time: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    format: WaveformFormat::Abs,
    height: 96.0,
    selectable: true,
    show_time: true,
};

struct Playground {
    selection: Option<WaveformSelection>,
    time: f32,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        selection: Some(REGION),
        time: 96.0,
        values: INITIAL,
    })
    .into()
}

fn peaks(format: WaveformFormat) -> impl Iterator<Item = f32> {
    (0..600).flat_map(move |index| {
        let index = index as f32;
        let peak = 0.1 + 0.8 * ((index * 0.37).sin() * (index * 0.043).sin()).abs();
        let low = (format == WaveformFormat::Pairs).then_some(-peak);

        low.into_iter().chain([peak])
    })
}

/// Returns the code of a waveform with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Waveform"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    call(".label(\"Episode 42\")".to_string());
    call(".peaks(peaks)".to_string());
    call(".value(96.0)".to_string());

    if values.format == WaveformFormat::Pairs {
        names.push("WaveformFormat");
        call(".format(WaveformFormat::Pairs)".to_string());
    }

    if values.height != 96.0 {
        call(format!(".height({:?})", values.height));
    }

    if values.selectable {
        names.push("WaveformSelection");
        call(".selectable(true)".to_string());
        call(format!(".selection(Some({REGION:?}))"));
    }

    if !values.show_time {
        call(".show_time(false)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    call(
        ".on_value_change(|time, _, cx| {\n        // Keep `time` and pass it to `.value(..)`.\n    })"
            .to_string(),
    );

    if values.selectable {
        call(
            ".on_selection_change(|selection, _, cx| {\n        // Keep `selection` and pass it to `.selection(..)`.\n    })"
                .to_string(),
        );
    }

    let imports = playground::use_grid(&names);
    let peak = "0.1 + 0.8 * ((index * 0.37).sin() * (index * 0.043).sin()).abs()";
    let peaks = match values.format {
        WaveformFormat::Abs => format!(
            "let peaks = (0..600).map(|index| {{\n    let index = index as f32;\n\n    {peak}\n}});"
        ),
        WaveformFormat::Pairs => format!(
            "// A minimum and a maximum for each point.\nlet peaks = (0..600).flat_map(|index| {{\n    let index = index as f32;\n    let peak = {peak};\n\n    [-peak, peak]\n}});"
        ),
    };

    format!("{imports}\n\n{peaks}\n\nWaveform::new(\"episode\", 252.0){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let (on_value, on_selection) = (cx.entity(), cx.entity());
        let waveform = Waveform::new("playground-waveform", 252.0)
            .label("Episode 42")
            .peaks(peaks(values.format))
            .format(values.format)
            .height(values.height)
            .selectable(values.selectable)
            .selection(self.selection)
            .show_time(values.show_time)
            .disabled(values.disabled)
            .value(self.time)
            .on_value_change(move |time, _, cx| {
                on_value.update(cx, |view, cx| {
                    view.time = time;
                    cx.notify();
                })
            })
            .on_selection_change(move |selection, _, cx| {
                on_selection.update(cx, |view, cx| {
                    view.selection = selection;
                    cx.notify();
                })
            });
        let props = vec![
            playground::segmented(
                "format",
                FORMATS,
                values.format,
                |view: &mut Self, value| view.values.format = value,
                cx,
            ),
            playground::segmented(
                "height",
                HEIGHTS,
                values.height,
                |view: &mut Self, value| view.values.height = value,
                cx,
            ),
            playground::switch(
                "selectable",
                values.selectable,
                false,
                // A new first selection starts over.
                |view: &mut Self, value| {
                    view.values.selectable = value;
                    view.selection = value.then_some(REGION);
                },
                cx,
            ),
            playground::switch(
                "show_time",
                values.show_time,
                false,
                |view: &mut Self, value| view.values.show_time = value,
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
        let is_changed = values != INITIAL || self.time != 96.0 || self.selection != Some(REGION);

        playground::frame(
            "waveform-playground",
            div().w_full().max_w(px(640.0)).child(waveform),
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.selection = Some(REGION);
                view.time = 96.0;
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
            selectable: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::Waveform;"));
        assert!(!code.contains(".format("));
        assert!(!code.contains(".height("));
        assert!(!code.contains(".selection("));
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let code = code(&Values {
            format: WaveformFormat::Pairs,
            ..INITIAL
        });

        assert!(
            code.starts_with("use grid_gpui::{Waveform, WaveformFormat, WaveformSelection};")
        );
        assert!(code.contains(".selection(Some(WaveformSelection { start: 96.0, end: 131.0 }))"));
        assert!(code.contains("[-peak, peak]"));
        assert!(code.contains(".on_selection_change("));
    }
}
