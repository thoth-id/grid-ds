use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{LineChart, LinePoint, LineSeries};

const THIS_MONTH: [f64; 8] = [212.0, 198.0, 240.0, 231.0, 260.0, 255.0, 281.0, 302.0];
const LAST_MONTH: [f64; 8] = [180.0, 176.0, 201.0, 194.0, 215.0, 209.0, 226.0, 244.0];

fn november(values: &[f64]) -> impl Iterator<Item = LinePoint> + '_ {
    values
        .iter()
        .enumerate()
        .map(|(index, &value)| LinePoint::on(&format!("2026-11-{:02}", index + 1), value))
}

pub fn example() -> impl IntoElement {
    div().w_full().child(
        LineChart::new("periods")
            .label("Orders against the previous period")
            .series([
                LineSeries::new("This month", november(&THIS_MONTH)),
                LineSeries::new("Previous period", november(&LAST_MONTH)),
            ]),
    )
}
