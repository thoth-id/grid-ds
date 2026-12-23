use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{BarChart, BarSeries, ChartThreshold, Orientation};

const CATEGORIES: [&str; 6] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const SERIES: [(&str, [f64; 6]); 2] = [
    ("2026", [184.0, 212.0, 198.0, 241.0, 269.0, 253.0]),
    ("2025", [150.0, 171.0, 180.0, 196.0, 224.0, 219.0]),
];

const ORIENTATIONS: &[(&str, Orientation)] = &[
    ("vertical", Orientation::Vertical),
    ("horizontal", Orientation::Horizontal),
];
const HEIGHTS: &[(&str, u16)] = &[("200", 200), ("240", 240), ("320", 320)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    compare: bool,
    goal: bool,
    height: u16,
    orientation: Orientation,
}

const INITIAL: Values = Values {
    compare: false,
    goal: false,
    height: 240,
    orientation: Orientation::Vertical,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a chart with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["BarChart"];
    let mut calls = String::from("\n    .label(\"Orders per month\")");

    if values.compare {
        names.push("BarSeries");

        let series: String = SERIES
            .iter()
            .map(|(name, data)| format!("        BarSeries::new({name:?}, {data:?}),\n"))
            .collect();

        calls.push_str(&format!("\n    .series([\n{series}    ])"));
    } else {
        calls.push_str(&format!(
            "\n    .name(\"Orders\")\n    .data({:?})",
            SERIES[0].1
        ));
    }

    if values.goal {
        names.push("ChartThreshold");
        calls.push_str("\n    .thresholds([ChartThreshold::new(250.0).label(\"Goal\")])");
    }

    if values.height != INITIAL.height {
        calls.push_str(&format!("\n    .height({}.0)", values.height));
    }

    if values.orientation != Orientation::Vertical {
        names.push("Orientation");
        calls.push_str("\n    .orientation(Orientation::Horizontal)");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nBarChart::new(\"orders\")\n    .categories({CATEGORIES:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let chart = BarChart::new("playground-bar-chart")
            .categories(CATEGORIES)
            .label("Orders per month")
            .height(f32::from(values.height))
            .orientation(values.orientation);
        let chart = if values.compare {
            chart.series(SERIES.map(|(name, data)| BarSeries::new(name, data)))
        } else {
            chart.name("Orders").data(SERIES[0].1)
        };
        let chart = chart.thresholds(
            values
                .goal
                .then(|| ChartThreshold::new(250.0).label("Goal")),
        );
        let props = vec![
            playground::segmented(
                "orientation",
                ORIENTATIONS,
                values.orientation,
                |view: &mut Self, value| view.values.orientation = value,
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
                "compare",
                values.compare,
                false,
                |view: &mut Self, value| view.values.compare = value,
                cx,
            ),
            playground::switch(
                "goal",
                values.goal,
                false,
                |view: &mut Self, value| view.values.goal = value,
                cx,
            ),
        ];

        playground::frame(
            "bar-chart-playground",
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

        assert!(code.starts_with("use grid_gpui::BarChart;"));
        assert!(code.contains(".categories([\"Jan\", \"Feb\""));
        assert!(code.contains(".data([184.0, 212.0"));
        assert!(!code.contains(".height("));
        assert!(!code.contains(".orientation("));
        assert!(!code.contains(".thresholds("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            compare: true,
            goal: true,
            height: 320,
            orientation: Orientation::Horizontal,
        });

        assert!(code.starts_with(
            "use grid_gpui::{BarChart, BarSeries, ChartThreshold, Orientation};"
        ));
        assert!(code.contains("BarSeries::new(\"2025\", [150.0"));
        assert!(code.contains(".height(320.0)"));
        assert!(code.contains(".orientation(Orientation::Horizontal)"));
        assert!(!code.contains(".data("));
    }
}
