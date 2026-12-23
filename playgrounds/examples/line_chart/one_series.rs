use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{LineChart, LinePoint, LineSeries};

const ORDERS: [f64; 8] = [212.0, 198.0, 240.0, 231.0, 260.0, 255.0, 281.0, 302.0];

fn november(values: &[f64]) -> impl Iterator<Item = LinePoint> + '_ {
    values
        .iter()
        .enumerate()
        .map(|(index, &value)| LinePoint::on(&format!("2026-11-{:02}", index + 1), value))
}

pub fn example() -> impl IntoElement {
    div().w_full().child(
        LineChart::new("orders")
            .label("Orders per day")
            .series([LineSeries::new("Orders", november(&ORDERS))]),
    )
}
