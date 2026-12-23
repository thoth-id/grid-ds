use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{InputState, Spectrum, SpectrumMode};

const LABEL: &str = "Host voice";

const MODES: &[(&str, SpectrumMode)] = &[("bars", SpectrumMode::Bars), ("line", SpectrumMode::Line)];

const BANDS: &[(&str, Option<usize>)] = &[("default", None), ("16", Some(16)), ("32", Some(32))];

const RANGES: &[(&str, bool)] = &[("full", false), ("low", true)];

const HEIGHTS: &[(&str, f32)] = &[("96", 96.0), ("160", 160.0), ("240", 240.0)];

const BINS: &str = "// Sample bins in dB, from 0 to 24 kHz.
let bins = (0..1024).map(|index| {
    let frequency = (index as f32 + 0.5) * 24000.0 / 1024.0;
    let formant = |centre: f32| (-5.0 * (frequency / centre).log2().powi(2)).exp();

    -14.0 - 20.0 * (1.0 + frequency / 200.0).log10()
        + 16.0 * formant(190.0)
        + 12.0 * formant(500.0)
        + 9.0 * formant(2400.0)
});";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    bands: Option<usize>,
    height: f32,
    is_low: bool,
    mode: SpectrumMode,
}

const INITIAL: Values = Values {
    bands: None,
    height: 160.0,
    is_low: false,
    mode: SpectrumMode::Bars,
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

fn bins() -> impl Iterator<Item = f32> {
    (0..1024).map(|index| {
        let frequency = (index as f32 + 0.5) * 24000.0 / 1024.0;
        let formant = |centre: f32| (-5.0 * (frequency / centre).log2().powi(2)).exp();

        -14.0 - 20.0 * (1.0 + frequency / 200.0).log10()
            + 16.0 * formant(190.0)
            + 12.0 * formant(500.0)
            + 9.0 * formant(2400.0)
    })
}

/// Returns the code of a spectrum with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["Spectrum"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    call(format!(".label({label:?})"));
    call(".bins(bins)".to_string());

    if values.mode != SpectrumMode::default() {
        names.push("SpectrumMode");
        call(".mode(SpectrumMode::Line)".to_string());
    }

    if let Some(bands) = values.bands {
        call(format!(".bands({bands})"));
    }

    if values.is_low {
        call(".f_max(2000.0)".to_string());
    }

    if values.height != 160.0 {
        call(format!(".height({:?})", values.height));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\n{BINS}\n\nSpectrum::new(\"voice\"){calls}")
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
        let spectrum = Spectrum::new("playground-spectrum")
            .label(label.clone())
            .bins(bins())
            .mode(values.mode)
            .height(values.height);
        let spectrum = match values.bands {
            Some(bands) => spectrum.bands(bands),
            None => spectrum,
        };
        let spectrum = if values.is_low {
            spectrum.f_max(2000.0)
        } else {
            spectrum
        };
        let props = vec![
            playground::segmented(
                "mode",
                MODES,
                values.mode,
                |view: &mut Self, value| view.values.mode = value,
                cx,
            ),
            playground::segmented(
                "bands",
                BANDS,
                values.bands,
                |view: &mut Self, value| view.values.bands = value,
                cx,
            ),
            playground::segmented(
                "range",
                RANGES,
                values.is_low,
                |view: &mut Self, value| view.values.is_low = value,
                cx,
            ),
            playground::segmented(
                "height",
                HEIGHTS,
                values.height,
                |view: &mut Self, value| view.values.height = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || text != LABEL;

        playground::frame(
            "spectrum-playground",
            div().w_full().max_w(px(560.0)).child(spectrum),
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
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::Spectrum;"));
        assert!(!code.contains(".mode("));
        assert!(!code.contains(".bands("));
        assert!(!code.contains(".height("));
    }

    #[test]
    fn a_line_imports_its_mode() {
        let code = code(
            &Values {
                mode: SpectrumMode::Line,
                ..INITIAL
            },
            LABEL,
        );

        assert!(code.starts_with("use grid_gpui::{Spectrum, SpectrumMode};"));
    }
}
