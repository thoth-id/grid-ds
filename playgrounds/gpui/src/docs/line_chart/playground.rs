use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ChartThreshold, LineChart, LinePoint, LineSeries, ThresholdTone};

const DATA: [(&str, [f64; 8]); 3] = [
    ("This month", [212.0, 198.0, 240.0, 231.0, 260.0, 255.0, 281.0, 302.0]),
    ("Previous period", [180.0, 176.0, 201.0, 194.0, 215.0, 209.0, 226.0, 244.0]),
    ("Baseline", [150.0, 160.0, 155.0, 170.0, 168.0, 175.0, 180.0, 185.0]),
];

const COUNTS: &[(&str, usize)] = &[("1", 1), ("2", 2), ("3", 3)];
const HEIGHTS: &[(&str, u16)] = &[("200", 200), ("240", 240), ("320", 320)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    height: u16,
    series: usize,
    threshold: bool,
}

const INITIAL: Values = Values {
    height: 240,
    series: 2,
    threshold: false,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

fn points(values: [f64; 8]) -> impl Iterator<Item = LinePoint> {
    values
        .into_iter()
        .enumerate()
        .map(|(index, value)| LinePoint::on(&format!("2026-11-0{}", index + 1), value))
}

/// Returns the code of a chart with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["LineChart", "LinePoint", "LineSeries"];
    let series: String = DATA[..values.series]
        .iter()
        .map(|(name, data)| {
            format!("        LineSeries::new(\n            {name:?},\n            points({data:?}),\n        ),\n")
        })
        .collect();
    let mut calls = format!("\n    .label(\"Orders per day\")\n    .series([\n{series}    ])");

    if values.threshold {
        names.insert(0, "ChartThreshold");
        names.push("ThresholdTone");
        calls.push_str(
            "\n    .thresholds([ChartThreshold::new(280.0)\n        .label(\"Goal\")\n        .tone(ThresholdTone::Success)])",
        );
    }

    if values.height != INITIAL.height {
        calls.push_str(&format!("\n    .height({}.0)", values.height));
    }

    let imports = playground::use_grid(&names);
    let helper = "fn points(values: [f64; 8]) -> impl Iterator<Item = LinePoint> {\n    values\n        .into_iter()\n        .enumerate()\n        .map(|(day, value)| LinePoint::on(&format!(\"2026-11-0{}\", day + 1), value))\n}";

    format!("{imports}\n\n{helper}\n\nLineChart::new(\"orders\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let series = DATA[..values.series]
            .iter()
            .map(|(name, data)| LineSeries::new(*name, points(*data)));
        let chart = LineChart::new("playground-line-chart")
            .label("Orders per day")
            .height(f32::from(values.height))
            .series(series)
            .thresholds(values.threshold.then(|| {
                ChartThreshold::new(280.0)
                    .label("Goal")
                    .tone(ThresholdTone::Success)
            }));
        let props = vec![
            playground::segmented(
                "series",
                COUNTS,
                values.series,
                |view: &mut Self, value| view.values.series = value,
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
                "threshold",
                values.threshold,
                false,
                |view: &mut Self, value| view.values.threshold = value,
                cx,
            ),
        ];

        playground::frame(
            "line-chart-playground",
            div().w_full().child(chart),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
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
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::{LineChart, LinePoint, LineSeries};"));
        assert!(code.contains("\"Previous period\""));
        assert!(!code.contains("\"Baseline\""));
        assert!(!code.contains(".height("));
        assert!(!code.contains(".thresholds("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            height: 320,
            series: 3,
            threshold: true,
        });

        assert!(code.contains("use grid_gpui::{ChartThreshold, LineChart"));
        assert!(code.contains("\"Baseline\""));
        assert!(code.contains(".height(320.0)"));
        assert!(code.contains(".tone(ThresholdTone::Success)"));
    }
}
