use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{Fader, FaderUnit, InputState, MeterValue, Orientation};

const LABEL: &str = "Mic volume";

const METERS: &[(&str, Option<MeterValue>)] = &[
    ("none", None),
    ("mono", Some(MeterValue::Mono(-18.0))),
    ("stereo", Some(MeterValue::Stereo(-14.0, -20.0))),
];

const ORIENTATIONS: &[(&str, Orientation)] = &[
    ("vertical", Orientation::Vertical),
    ("horizontal", Orientation::Horizontal),
];

const UNITS: &[(&str, FaderUnit)] = &[("db", FaderUnit::Db), ("percent", FaderUnit::Percent)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    meter: Option<MeterValue>,
    orientation: Orientation,
    show_value: bool,
    unit: FaderUnit,
    value: f32,
}

const INITIAL: Values = Values {
    disabled: false,
    meter: Some(MeterValue::Mono(-18.0)),
    orientation: Orientation::Vertical,
    show_value: true,
    unit: FaderUnit::Db,
    value: -4.0,
};

fn first_value(unit: FaderUnit) -> f32 {
    match unit {
        FaderUnit::Db => -4.0,
        FaderUnit::Percent => 60.0,
    }
}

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

/// Returns the code of a fader with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["Fader"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if !label.is_empty() {
        call(format!(".label({label:?})"));
    }

    if values.unit == FaderUnit::Percent {
        names.push("FaderUnit");
        call(".unit(FaderUnit::Percent)".to_string());
    }

    if let Some(meter) = values.meter {
        names.push("MeterValue");
        call(format!(".meter(MeterValue::{meter:?})"));
    }

    if values.orientation == Orientation::Horizontal {
        names.push("Orientation");
        call(".orientation(Orientation::Horizontal)".to_string());
    }

    if !values.show_value {
        call(".show_value(false)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    call(format!(".default_value({:?})", first_value(values.unit)));
    call(format!(".value({:?})", first_value(values.unit)));
    call(
        ".on_value_change(|value, _, cx| {\n        // Keep `value` and pass it to `.value(..)`.\n    })"
            .to_string(),
    );

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nFader::new(\"volume\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let fader = Fader::new("playground-fader")
            .unit(values.unit)
            .orientation(values.orientation)
            .show_value(values.show_value)
            .disabled(values.disabled)
            .default_value(first_value(values.unit))
            .value(values.value)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.values.value = value;
                    cx.notify();
                })
            });
        let fader = match values.meter {
            Some(meter) => fader.meter(meter),
            None => fader,
        };
        let fader = if label.is_empty() {
            fader
        } else {
            fader.label(label.clone())
        };
        let props = vec![
            playground::segmented(
                "orientation",
                ORIENTATIONS,
                values.orientation,
                |view: &mut Self, value| view.values.orientation = value,
                cx,
            ),
            playground::segmented(
                "unit",
                UNITS,
                values.unit,
                // The two units have different ranges, so each starts at its own value.
                |view: &mut Self, value| {
                    view.values.unit = value;
                    view.values.value = first_value(value);
                },
                cx,
            ),
            playground::segmented(
                "meter",
                METERS,
                values.meter,
                |view: &mut Self, value| view.values.meter = value,
                cx,
            ),
            playground::switch(
                "show_value",
                values.show_value,
                false,
                |view: &mut Self, value| view.values.show_value = value,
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
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "fader-playground",
            div().child(fader),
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
    fn default_props_are_left_out_of_the_code() {
        let code = code(
            &Values {
                meter: None,
                ..INITIAL
            },
            "",
        );

        assert!(code.starts_with("use grid_gpui::Fader;"));
        assert!(!code.contains(".label("));
        assert!(!code.contains(".unit("));
        assert!(!code.contains(".orientation("));
        assert!(!code.contains(".meter("));
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let values = Values {
            orientation: Orientation::Horizontal,
            unit: FaderUnit::Percent,
            ..INITIAL
        };

        let code = code(&values, LABEL);

        assert!(code.starts_with("use grid_gpui::{Fader, FaderUnit, MeterValue, Orientation};"));
        assert!(code.contains(".default_value(60.0)"));
        assert!(code.contains(".value(60.0)"));
    }
}
