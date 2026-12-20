use super::chart::{
    Active, ActiveHandler, ChartThreshold, Hit, Mark, Plot, TICK_FACE, TipRow, ink, language,
    legend, paint_thresholds, paint_tip,
};
use super::draw::{Anchor, Pen};
use crate::core::charts::{
    DateFormat, TickRange, date_ticks, format_date, format_number, parse_date, series_style, ticks,
};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::{ActiveTheme, Appearance};
use crate::tokens::Colors;
use gpui::{App, ElementId, IntoElement, RenderOnce, SharedString, Window, div, prelude::*};
use std::collections::HashMap;
use std::rc::Rc;

const MARGIN_BOTTOM: f32 = 26.0;
const MARGIN_RIGHT: f32 = 16.0;
const MARGIN_TOP: f32 = 10.0;

type Format = Rc<dyn Fn(f64) -> SharedString>;
type XFormat = Rc<dyn Fn(f64, bool) -> SharedString>;

/// One point of a series, on a number or a date.
#[derive(Clone, Copy, Debug)]
pub struct LinePoint {
    x: f64,
    y: f64,
    is_date: bool,
}

impl LinePoint {
    pub fn new(x: f64, y: f64) -> Self {
        Self {
            x,
            y,
            is_date: false,
        }
    }

    /// Returns a point on an ISO date, such as `2026-11-05`. One that is not a real date is left
    /// out.
    pub fn on(date: &str, y: f64) -> Self {
        Self {
            x: parse_date(date).unwrap_or(f64::NAN),
            y,
            is_date: true,
        }
    }
}

/// A named line. Series may have different `x` values.
#[derive(Clone, Debug)]
pub struct LineSeries {
    name: SharedString,
    data: Vec<LinePoint>,
}

impl LineSeries {
    pub fn new(name: impl Into<SharedString>, data: impl IntoIterator<Item = LinePoint>) -> Self {
        Self {
            name: name.into(),
            data: data.into_iter().collect(),
        }
    }
}

/// Lines for change over time. It fills the width of its container. The first series is a solid
/// `ink` line, the next ones dashed `ink-muted` and dotted `ink-subtle`; points are square and
/// drawn only up to 16 points.
///
/// Hover shows a crosshair and a popover with every series at that `x`. Tab in and use Left,
/// Right, Home and End to move along the points; Escape closes the popover.
#[derive(IntoElement)]
pub struct LineChart {
    id: ElementId,
    axis_format: Option<Format>,
    format: Option<Format>,
    height: f32,
    label: Option<SharedString>,
    language: Option<Language>,
    on_active_change: Option<ActiveHandler>,
    series: Vec<LineSeries>,
    thresholds: Vec<ChartThreshold>,
    x_format: Option<XFormat>,
    y_max: Option<f64>,
    y_min: Option<f64>,
}

impl LineChart {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            axis_format: None,
            format: None,
            height: 240.0,
            label: None,
            language: None,
            on_active_change: None,
            series: Vec::new(),
            thresholds: Vec::new(),
            x_format: None,
            y_max: None,
            y_min: None,
        }
    }

    /// Shortens the ticks of the value axis.
    pub fn axis_format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.axis_format = Some(Rc::new(format));
        self
    }

    /// Writes values. Default: grouped by language.
    pub fn format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Some(Rc::new(format));
        self
    }

    /// In px. Default 240. The width follows the container.
    pub fn height(mut self, height: f32) -> Self {
        self.height = height;
        self
    }

    /// Names the chart for screen readers. Always set it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the language of grouped numbers and dates. Default: the language of the built-in texts.
    pub fn language(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Runs when the popover opens on another point, with its index, and with `None` when it
    /// closes. For a detail panel that follows the reading.
    pub fn on_active_change(
        mut self,
        handler: impl Fn(Option<usize>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_active_change = Some(Rc::new(handler));
        self
    }

    pub fn series(mut self, series: impl IntoIterator<Item = LineSeries>) -> Self {
        self.series.extend(series);
        self
    }

    /// Dashed lines for a goal or a limit.
    pub fn thresholds(mut self, thresholds: impl IntoIterator<Item = ChartThreshold>) -> Self {
        self.thresholds.extend(thresholds);
        self
    }

    /// Writes an `x` value. The flag is true in the popover and the readout for screen readers,
    /// where a date gets its year.
    pub fn x_format(mut self, format: impl Fn(f64, bool) -> SharedString + 'static) -> Self {
        self.x_format = Some(Rc::new(format));
        self
    }

    /// Widens the range of the value axis to include this value.
    pub fn y_max(mut self, y_max: f64) -> Self {
        self.y_max = Some(y_max);
        self
    }

    /// Widens the range of the value axis to include this value.
    pub fn y_min(mut self, y_min: f64) -> Self {
        self.y_min = Some(y_min);
        self
    }
}

fn default_x_format(is_date: bool, language: Language) -> XFormat {
    Rc::new(move |x, is_full| {
        if !is_date {
            return format_number(x, language).into();
        }

        let format = if is_full {
            DateFormat::Full
        } else {
            DateFormat::Day
        };

        format_date(x, format, language).into()
    })
}

impl RenderOnce for LineChart {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let appearance = cx.theme().appearance;
        let language = language(self.language, cx);
        let series: Vec<LineSeries> = self
            .series
            .into_iter()
            .map(|item| LineSeries {
                name: item.name,
                data: item
                    .data
                    .into_iter()
                    .filter(|point| point.x.is_finite() && point.y.is_finite())
                    .collect(),
            })
            .collect();
        let is_date = series
            .first()
            .and_then(|item| item.data.first())
            .is_some_and(|point| point.is_date);
        let format = self
            .format
            .unwrap_or_else(|| Rc::new(move |value| format_number(value, language).into()));
        let format_axis = self.axis_format.unwrap_or_else(|| format.clone());
        let format_x = self
            .x_format
            .unwrap_or_else(|| default_x_format(is_date, language));
        let mut xs: Vec<f64> = series
            .iter()
            .flat_map(|item| item.data.iter().map(|point| point.x))
            .collect();

        xs.sort_by(f64::total_cmp);
        xs.dedup();

        let lookup: Vec<HashMap<u64, f64>> = series
            .iter()
            .map(|item| {
                item.data
                    .iter()
                    .map(|point| (point.x.to_bits(), point.y))
                    .collect()
            })
            .collect();
        let count = xs.len();
        let plot_height = self.height - MARGIN_TOP - MARGIN_BOTTOM;
        let tick_count = ((plot_height / 44.0).floor() as usize + 1).clamp(3, 6);
        let (low, high) = series
            .iter()
            .flat_map(|item| item.data.iter().map(|point| point.y))
            .chain(self.thresholds.iter().map(ChartThreshold::value))
            .chain(self.y_min)
            .chain(self.y_max)
            .filter(|value| value.is_finite())
            .fold((f64::INFINITY, f64::NEG_INFINITY), |(low, high), value| {
                (low.min(value), high.max(value))
            });
        let title = self.label.unwrap_or_else(|| cx.text(Text::ChartsLine));
        let names: Vec<SharedString> = series.iter().map(|item| item.name.clone()).collect();
        let thresholds = self
            .thresholds
            .into_iter()
            .filter(|threshold| threshold.value().is_finite())
            .map(|threshold| {
                let text = format(threshold.value()).to_string();

                (threshold, text)
            })
            .collect();
        let has_points = count > 0;
        let axis = if has_points {
            ticks(low, high, tick_count)
        } else {
            TickRange {
                lo: 0.0,
                hi: 1.0,
                ticks: Vec::new(),
            }
        };
        let tick_width = axis
            .ticks
            .iter()
            .map(|&tick| format_axis(tick).chars().count())
            .max()
            .unwrap_or(0);
        let chart = Chart {
            axis,
            format,
            format_axis,
            format_x,
            height: self.height,
            is_date,
            language,
            lookup,
            names: names.clone(),
            plot_left: tick_width as f32 * 7.2 + 14.0,
            thresholds,
            xs,
        };
        let summary = {
            let key = if series.len() == 1 {
                Text::ChartsLineSummary
            } else {
                Text::ChartsLineSummaryMulti
            };
            let key = if count == 1 { key.singular() } else { key };
            let (from, to) = match (chart.xs.first(), chart.xs.last()) {
                (Some(&from), Some(&to)) => {
                    ((chart.format_x)(from, true), (chart.format_x)(to, true))
                }
                _ => (SharedString::default(), SharedString::default()),
            };
            let joined = names
                .iter()
                .map(SharedString::as_ref)
                .collect::<Vec<&str>>()
                .join(", ");

            cx.text_with(
                key,
                &[
                    ("count", &series.len()),
                    ("from", &from),
                    ("label", &title),
                    ("n", &count),
                    ("names", &joined),
                    ("to", &to),
                ],
            )
        };
        let items: Vec<SharedString> = (0..count)
            .map(|index| {
                let values: Vec<String> = (0..series.len())
                    .map(|series| format!("{} {}", names[series], chart.write(series, index)))
                    .collect();

                format!(
                    "{}: {}",
                    (chart.format_x)(chart.xs[index], true),
                    values.join(", ")
                )
                .into()
            })
            .collect();
        let details = items.join("; ");
        let plot = Plot {
            id: self.id,
            height: self.height,
            summary,
            details: details.into(),
            items,
            group: 1,
            on_active: self.on_active_change,
            paint: Box::new(move |pen, active| {
                chart.paint(pen, &colors, appearance, &series, active)
            }),
        };

        div()
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .when(names.len() > 1, |chart| {
                chart.child(legend(&names, Mark::Line, cx))
            })
            .child(plot.render(window, cx))
    }
}

struct Chart {
    axis: TickRange,
    format: Format,
    format_axis: Format,
    format_x: XFormat,
    height: f32,
    is_date: bool,
    language: Language,
    lookup: Vec<HashMap<u64, f64>>,
    names: Vec<SharedString>,
    plot_left: f32,
    thresholds: Vec<(ChartThreshold, String)>,
    xs: Vec<f64>,
}

impl Chart {
    fn value(&self, series: usize, index: usize) -> Option<f64> {
        self.lookup[series].get(&self.xs[index].to_bits()).copied()
    }

    fn write(&self, series: usize, index: usize) -> SharedString {
        self.value(series, index)
            .map_or_else(|| "-".into(), |value| (self.format)(value))
    }

    fn paint(
        &self,
        pen: &mut Pen,
        colors: &Colors,
        appearance: Appearance,
        series: &[LineSeries],
        active: &Active,
    ) -> Hit {
        let count = self.xs.len();

        if count == 0 {
            return Box::new(|_, _| None);
        }

        let width = pen.width();
        let (left, right) = (self.plot_left, width - MARGIN_RIGHT);
        let (top, bottom) = (MARGIN_TOP, self.height - MARGIN_BOTTOM);
        let (x_low, x_high) = (self.xs[0], self.xs[count - 1]);
        let x_span = if x_high == x_low { 1.0 } else { x_high - x_low };
        let (axis_lo, axis_hi) = (self.axis.lo, self.axis.hi);
        let plot_x = move |value: f64| -> f32 {
            if count < 2 {
                (left + right) / 2.0
            } else {
                left + ((value - x_low) / x_span) as f32 * (right - left)
            }
        };
        let plot_y = move |value: f64| -> f32 {
            bottom - ((value - axis_lo) / (axis_hi - axis_lo)) as f32 * (bottom - top)
        };
        let selected = if active.is_closed {
            None
        } else {
            active.hover.or(active.focus)
        };

        for &tick in &self.axis.ticks {
            let position = plot_y(tick);

            pen.hline(left, right, position, colors.line);
            pen.text(
                &(self.format_axis)(tick),
                left - 8.0,
                position + 4.0,
                TICK_FACE,
                colors.ink_muted,
                Anchor::End,
            );
        }

        for (index, (position, label)) in self.x_ticks(left, right).into_iter().enumerate() {
            let position = plot_x(position);
            let half = label.chars().count() as f32 * 3.6;
            let anchor = if index == 0 && position - half < left - 8.0 {
                Anchor::Start
            } else if position + half > width + 8.0 {
                Anchor::End
            } else {
                Anchor::Middle
            };

            pen.text(
                &label,
                position,
                bottom + 16.0,
                TICK_FACE,
                colors.ink_muted,
                anchor,
            );
        }

        pen.hline(left, right, bottom, colors.line_strong);
        paint_thresholds(
            pen,
            colors,
            &self.thresholds,
            plot_y,
            false,
            [left, right, top, bottom],
        );

        for (index, item) in series.iter().enumerate() {
            let style = series_style(index);
            let color = ink(colors, style.ink);
            let mut points: Vec<(f64, f64)> =
                item.data.iter().map(|point| (point.x, point.y)).collect();

            points.sort_by(|first, second| first.0.total_cmp(&second.0));

            let path: Vec<(f32, f32)> = points
                .iter()
                .map(|&(x, y)| (plot_x(x), plot_y(y)))
                .collect();

            pen.stroke(&path, 1.5, color, style.dash);

            if count <= 16 {
                for (x, y) in path {
                    pen.fill(x - 2.0, y - 2.0, 4.0, 4.0, color);
                }
            }
        }

        if let Some(index) = selected.filter(|&index| index < count) {
            let x = plot_x(self.xs[index]);

            pen.vline(x, top, bottom, colors.ink_muted);

            for series in 0..series.len() {
                if let Some(value) = self.value(series, index) {
                    let color = ink(colors, series_style(series).ink);
                    let y = plot_y(value);

                    pen.fill(x - 5.0, y - 5.0, 10.0, 10.0, color);
                    pen.fill(x - 3.0, y - 3.0, 6.0, 6.0, colors.bg);
                }
            }
        }

        let band = if count < 2 {
            right - left
        } else {
            (right - left) / (count - 1) as f32
        };
        let column = |index: usize| {
            let center = plot_x(self.xs[index]);

            (
                (center - band / 2.0).max(left - 4.0),
                (center + band / 2.0).min(right + 4.0),
            )
        };

        if let Some((from, to)) = active.focus.filter(|&index| index < count).map(column) {
            pen.frame(from, top, to - from, bottom - top, 2.0, colors.focus);
        }

        if let Some(index) = selected.filter(|&index| index < count) {
            let rows: Vec<TipRow> = (0..series.len())
                .map(|series| TipRow {
                    series,
                    name: self.names[series].clone(),
                    value: self.write(series, index).to_string(),
                })
                .collect();
            let title = (self.format_x)(self.xs[index], true);

            pen.faded(active.alpha, |pen| {
                paint_tip(
                    pen,
                    colors,
                    appearance,
                    &title,
                    &rows,
                    Mark::Line,
                    (plot_x(self.xs[index]), top),
                );
            });
        }

        let spans: Vec<(f32, f32)> = (0..count).map(column).collect();

        Box::new(move |x, y| {
            if y < top || y > bottom {
                return None;
            }

            spans.iter().position(|&(from, to)| x >= from && x <= to)
        })
    }

    /// Returns the labels of the x axis: where they sit as a value, and the text.
    fn x_ticks(&self, left: f32, right: f32) -> Vec<(f64, String)> {
        let (low, high) = (self.xs[0], self.xs[self.xs.len() - 1]);

        if self.is_date {
            let max = (((right - left) / 88.0).floor() as usize).max(2);

            return date_ticks(low, high, max, self.language)
                .into_iter()
                .map(|tick| (tick.time, tick.label))
                .collect();
        }

        let count = (((right - left) / 72.0).floor() as usize).clamp(2, 8);

        ticks(low, high, count)
            .ticks
            .into_iter()
            .filter(|&tick| tick >= low && tick <= high)
            .map(|tick| (tick, (self.format_x)(tick, false).to_string()))
            .collect()
    }
}
