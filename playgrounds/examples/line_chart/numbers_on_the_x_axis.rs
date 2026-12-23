use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{LineChart, LinePoint, LineSeries};

const LATENCY: [f64; 12] = [
    212.0, 205.0, 230.0, 244.0, 238.0, 262.0, 301.0, 356.0, 342.0, 298.0, 276.0, 251.0,
];

pub fn example() -> impl IntoElement {
    let points = LATENCY
        .iter()
        .enumerate()
        .map(|(hour, &value)| LinePoint::new(hour as f64, value));

    div().w_full().child(
        LineChart::new("latency")
            .label("p95 latency by hour")
            .series([LineSeries::new("p95 latency", points)])
            .format(|value| format!("{value} ms").into())
            .axis_format(|value| format!("{value}").into())
            .x_format(|value, _| {
                let minute = (value.fract() * 60.0).round();

                format!("{:02}:{minute:02}", value.trunc()).into()
            }),
    )
}
