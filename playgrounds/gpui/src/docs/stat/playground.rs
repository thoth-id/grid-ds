use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Sparkline, Stat, StatGood, StatTrend, Tone};

const ORDERS: [f64; 10] = [41.0, 44.0, 39.0, 47.0, 45.0, 48.0, 46.0, 50.0, 49.0, 52.0];

const TRENDS: &[(&str, StatTrend)] = &[
    ("up", StatTrend::Up),
    ("down", StatTrend::Down),
    ("flat", StatTrend::Flat),
];
const GOODS: &[(&str, StatGood)] = &[("up", StatGood::Up), ("down", StatGood::Down)];
const TONES: &[(&str, Option<Tone>)] = &[
    ("not set", None),
    ("neutral", Some(Tone::Neutral)),
    ("info", Some(Tone::Info)),
    ("success", Some(Tone::Success)),
    ("warning", Some(Tone::Warning)),
    ("danger", Some(Tone::Danger)),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    caption: bool,
    delta: bool,
    good: StatGood,
    sparkline: bool,
    tone: Option<Tone>,
    trend: StatTrend,
}

const INITIAL: Values = Values {
    caption: true,
    delta: true,
    good: StatGood::Up,
    sparkline: false,
    tone: None,
    trend: StatTrend::Up,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

fn delta(trend: StatTrend) -> &'static str {
    match trend {
        StatTrend::Down => "-3.1%",
        StatTrend::Flat => "0.0%",
        StatTrend::Up => "+12.4%",
    }
}

/// Returns the code of a metric with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Stat"];
    let mut calls = String::new();

    if values.caption {
        calls.push_str("\n    .caption(\"vs. last 30 days\")");
    }

    if values.delta {
        calls.push_str(&format!("\n    .delta({:?})", delta(values.trend)));

        if values.tone.is_none() && values.trend != StatTrend::Flat && values.good == StatGood::Down
        {
            names.push("StatGood");
            calls.push_str("\n    .good(StatGood::Down)");
        }
    }

    if values.sparkline {
        names.insert(0, "Sparkline");
        calls.push_str(&format!(
            "\n    .sparkline(\n        Sparkline::new(\"spark\")\n            .data({ORDERS:?})\n            .label(\"Orders\"),\n    )"
        ));
    }

    if values.delta {
        if values.trend != StatTrend::Flat {
            names.push("StatTrend");
            calls.push_str(&format!("\n    .trend(StatTrend::{:?})", values.trend));
        }

        if let Some(tone) = values.tone {
            names.push("Tone");
            calls.push_str(&format!("\n    .tone(Tone::{tone:?})"));
        }
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nStat::new(\"Orders\", \"1,482\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut stat = Stat::new("Orders", "1,482")
            .good(values.good)
            .trend(values.trend);

        if values.caption {
            stat = stat.caption("vs. last 30 days");
        }

        if values.delta {
            stat = stat.delta(delta(values.trend));
        }

        if values.sparkline {
            stat = stat.sparkline(
                Sparkline::new("playground-spark")
                    .data(ORDERS)
                    .label("Orders"),
            );
        }

        if let Some(tone) = values.tone {
            stat = stat.tone(tone);
        }

        let mut props = vec![
            playground::switch(
                "delta",
                values.delta,
                false,
                |view: &mut Self, value| view.values.delta = value,
                cx,
            ),
        ];

        // The controls of the change go away without one: they cannot be disabled.
        if values.delta {
            props.push(playground::segmented(
                "trend",
                TRENDS,
                values.trend,
                |view: &mut Self, value| view.values.trend = value,
                cx,
            ));

            if values.trend != StatTrend::Flat && values.tone.is_none() {
                props.push(playground::segmented(
                    "good",
                    GOODS,
                    values.good,
                    |view: &mut Self, value| view.values.good = value,
                    cx,
                ));
            }

            props.push(playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ));
        }

        props.extend([
            playground::switch(
                "caption",
                values.caption,
                false,
                |view: &mut Self, value| view.values.caption = value,
                cx,
            ),
            playground::switch(
                "sparkline",
                values.sparkline,
                false,
                |view: &mut Self, value| view.values.sparkline = value,
                cx,
            ),
        ]);

        playground::frame(
            "stat-playground",
            div().w_full().max_w(px(240.0)).child(stat),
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
        let code = code(&Values {
            caption: false,
            delta: false,
            ..INITIAL
        });

        assert_eq!(
            code,
            "use grid_gpui::Stat;\n\nStat::new(\"Orders\", \"1,482\")"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            good: StatGood::Down,
            sparkline: true,
            trend: StatTrend::Down,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Sparkline, Stat, StatGood, StatTrend};"));
        assert!(code.contains(".good(StatGood::Down)"));
        assert!(code.contains(".trend(StatTrend::Down)"));
    }

    #[test]
    fn a_tone_replaces_good() {
        let code = code(&Values {
            good: StatGood::Down,
            tone: Some(Tone::Info),
            ..INITIAL
        });

        assert!(!code.contains(".good("));
        assert!(code.contains(".tone(Tone::Info)"));
    }
}
