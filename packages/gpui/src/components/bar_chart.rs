use super::chart::{
    Active, ActiveHandler, ChartThreshold, Hit, LABEL_FACE, Mark, Plot, TICK_FACE, TipRow, ink,
    language, legend, paint_thresholds, paint_tip,
};
use super::draw::{Anchor, Pen};
use super::orientation::Orientation;
use crate::core::charts::{TickRange, format_number, series_style, ticks};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::{ActiveTheme, Appearance};
use crate::tokens::Colors;
use gpui::{App, ElementId, IntoElement, RenderOnce, SharedString, Window, div, prelude::*};
use std::rc::Rc;

const MARGIN_BOTTOM: f32 = 26.0;
const MARGIN_RIGHT: f32 = 14.0;

type Format = Rc<dyn Fn(f64) -> SharedString>;

/// A named list of values, one per category, for grouped bars.
#[derive(Clone, Debug)]
pub struct BarSeries {
    name: SharedString,
    data: Vec<f64>,
}

impl BarSeries {
    pub fn new(name: impl Into<SharedString>, data: impl IntoIterator<Item = f64>) -> Self {
        Self {
            name: name.into(),
            data: data.into_iter().collect(),
        }
    }
}

/// Bars for comparing amounts across categories. It fills the width of its container. The first
/// series is `ink`, the next ones `ink-muted` and `ink-subtle`, and a legend names them.
/// Bars start at zero. Hover a category, or Tab in and use the arrow keys, Home and End, to read
/// its values; Escape closes the popover.
#[derive(IntoElement)]
pub struct BarChart {
    id: ElementId,
    axis_format: Option<Format>,
    categories: Vec<SharedString>,
    data: Vec<f64>,
    format: Option<Format>,
    height: f32,
    label: Option<SharedString>,
    language: Option<Language>,
    on_active_change: Option<ActiveHandler>,
    name: Option<SharedString>,
    orientation: Orientation,
    series: Vec<BarSeries>,
    thresholds: Vec<ChartThreshold>,
}

impl BarChart {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            axis_format: None,
            categories: Vec::new(),
            data: Vec::new(),
            format: None,
            height: 240.0,
            label: None,
            language: None,
            on_active_change: None,
            name: None,
            orientation: Orientation::Vertical,
            series: Vec::new(),
            thresholds: Vec::new(),
        }
    }

    /// Shortens the ticks of the value axis, such as "R$ 40 mil".
    pub fn axis_format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.axis_format = Some(Rc::new(format));
        self
    }

    pub fn categories(
        mut self,
        categories: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        self.categories = categories.into_iter().map(Into::into).collect();
        self
    }

    /// Sets the values of a single series, named by [`name`](Self::name).
    pub fn data(mut self, data: impl IntoIterator<Item = f64>) -> Self {
        self.data = data.into_iter().collect();
        self
    }

    /// Writes values in the popover and in the readout for screen readers. Default: grouped by
    /// language.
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

    /// Runs when the popover opens on another category, with its index, and with `None` when it
    /// closes. For a detail panel that follows the reading.
    pub fn on_active_change(
        mut self,
        handler: impl Fn(Option<usize>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_active_change = Some(Rc::new(handler));
        self
    }

    /// Names the single series in the popover. Default "Value".
    pub fn name(mut self, name: impl Into<SharedString>) -> Self {
        self.name = Some(name.into());
        self
    }

    /// Use horizontal for long category names.
    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    /// Several series, drawn as grouped bars. Up to three read well.
    pub fn series(mut self, series: impl IntoIterator<Item = BarSeries>) -> Self {
        self.series.extend(series);
        self
    }

    /// Dashed lines for a goal or a limit, drawn over the bars.
    pub fn thresholds(mut self, thresholds: impl IntoIterator<Item = ChartThreshold>) -> Self {
        self.thresholds.extend(thresholds);
        self
    }
}

impl RenderOnce for BarChart {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let appearance = cx.theme().appearance;
        let language = language(self.language, cx);
        let is_horizontal = self.orientation == Orientation::Horizontal;
        let format = self
            .format
            .unwrap_or_else(|| Rc::new(move |value| format_number(value, language).into()));
        let format_axis = self.axis_format.unwrap_or_else(|| format.clone());
        let series = if self.series.is_empty() {
            vec![BarSeries {
                name: self.name.unwrap_or_else(|| cx.text(Text::ChartsValue)),
                data: self.data,
            }]
        } else {
            self.series
        };
        let series_count = series.len();
        let categories = self.categories;
        let count = categories.len();
        let title = self.label.unwrap_or_else(|| cx.text(Text::ChartsBar));
        let names: Vec<SharedString> = series.iter().map(|item| item.name.clone()).collect();
        let thresholds: Vec<ChartThreshold> = self
            .thresholds
            .into_iter()
            .filter(|threshold| threshold.value().is_finite())
            .collect();
        let has_thresholds = !thresholds.is_empty();
        let margin_top = if is_horizontal && has_thresholds {
            22.0
        } else {
            10.0
        };
        let plot_height = self.height - margin_top - MARGIN_BOTTOM;
        let tick_count = if is_horizontal {
            5
        } else {
            ((plot_height / 44.0).floor() as usize + 1).clamp(3, 6)
        };
        let values = series
            .iter()
            .flat_map(|item| item.data.iter().copied())
            .chain(thresholds.iter().map(ChartThreshold::value))
            .chain([0.0])
            .filter(|value| value.is_finite());
        let (low, high) = values.fold((f64::INFINITY, f64::NEG_INFINITY), |(low, high), value| {
            (low.min(value), high.max(value))
        });
        let axis = ticks(low, high, tick_count);
        let max_length = categories
            .iter()
            .map(|name| name.chars().count())
            .max()
            .unwrap_or(0);
        let tick_width = axis
            .ticks
            .iter()
            .map(|&tick| format_axis(tick).chars().count())
            .max()
            .unwrap_or(0);
        let margin_left = if is_horizontal {
            (max_length as f32 * 6.6 + 16.0).clamp(48.0, 150.0)
        } else {
            tick_width as f32 * 7.2 + 14.0
        };
        let thresholds = thresholds
            .into_iter()
            .map(|threshold| {
                let text = format(threshold.value()).to_string();

                (threshold, text)
            })
            .collect();
        let chart = Chart {
            axis,
            categories,
            format,
            format_axis,
            height: self.height,
            is_horizontal,
            margin_left,
            margin_top,
            max_length,
            series,
            thresholds,
        };
        let summary_key = if series_count > 1 {
            Text::ChartsBarSummaryMulti
        } else {
            Text::ChartsBarSummary
        };
        let summary_key = if count == 1 {
            summary_key.singular()
        } else {
            summary_key
        };
        let joined = names
            .iter()
            .map(SharedString::as_ref)
            .collect::<Vec<&str>>()
            .join(&format!(" {} ", cx.text(Text::ChartsAnd)));
        let summary = cx.text_with(
            summary_key,
            &[("label", &title), ("n", &count), ("names", &joined)],
        );
        let details: String = (0..count)
            .map(|category| {
                let cells: Vec<String> = (0..series_count)
                    .map(|index| format!("{} {}", names[index], chart.write(index, category)))
                    .collect();

                format!("{}: {}", chart.categories[category], cells.join(", "))
            })
            .collect::<Vec<_>>()
            .join("; ");
        let items: Vec<SharedString> = (0..count * series_count)
            .map(|index| {
                let (category, series) = (index / series_count, index % series_count);
                let suffix = if series_count > 1 {
                    format!(", {}", names[series])
                } else {
                    String::new()
                };

                format!(
                    "{}{suffix}: {}",
                    chart.categories[category],
                    chart.write(series, category)
                )
                .into()
            })
            .collect();
        let plot = Plot {
            id: self.id,
            height: self.height,
            summary,
            details: details.into(),
            items,
            group: series_count,
            on_active: self.on_active_change,
            paint: Box::new(move |pen, active| chart.paint(pen, &colors, appearance, active)),
        };

        div()
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .when(series_count > 1, |chart| {
                chart.child(legend(&names, Mark::Bar, cx))
            })
            .child(plot.render(window, cx))
    }
}

/// Everything a frame of the chart needs, so that it can be drawn once the width is known.
struct Chart {
    axis: TickRange,
    categories: Vec<SharedString>,
    format: Format,
    format_axis: Format,
    height: f32,
    is_horizontal: bool,
    margin_left: f32,
    margin_top: f32,
    max_length: usize,
    series: Vec<BarSeries>,
    thresholds: Vec<(ChartThreshold, String)>,
}

struct Bar {
    x: f32,
    y: f32,
    width: f32,
    height: f32,
}

impl Chart {
    fn value(&self, series: usize, category: usize) -> f64 {
        self.series[series]
            .data
            .get(category)
            .copied()
            .filter(|value| value.is_finite())
            .unwrap_or(0.0)
    }

    fn write(&self, series: usize, category: usize) -> SharedString {
        (self.format)(self.value(series, category))
    }

    fn paint(
        &self,
        pen: &mut Pen,
        colors: &Colors,
        appearance: Appearance,
        active: &Active,
    ) -> Hit {
        let series_count = self.series.len();
        let count = self.categories.len();
        let is_horizontal = self.is_horizontal;
        let (x0, x1) = (self.margin_left, pen.width() - MARGIN_RIGHT);
        let (y0, y1) = (self.margin_top, self.height - MARGIN_BOTTOM);
        let plot_start = if is_horizontal { y0 } else { x0 };
        let span = if is_horizontal { y1 - y0 } else { x1 - x0 };
        let band = span / count.max(1) as f32;
        let max_bar: f32 = if is_horizontal { 28.0 } else { 56.0 };
        let bar_width = max_bar.min(band * 0.72 / series_count as f32);
        let group_width = bar_width * series_count as f32 + (series_count - 1) as f32;
        let (axis_lo, axis_hi) = (self.axis.lo, self.axis.hi);
        let scale = move |value: f64| -> f32 {
            let ratio = ((value - axis_lo) / (axis_hi - axis_lo)) as f32;

            if is_horizontal {
                x0 + ratio * (x1 - x0)
            } else {
                y1 - ratio * (y1 - y0)
            }
        };
        let zero = scale(0.0);
        let bars: Vec<Bar> = (0..count)
            .flat_map(|category| (0..series_count).map(move |series| (category, series)))
            .map(|(category, series)| {
                let end = scale(self.value(series, category));
                let offset = plot_start + band * category as f32 + (band - group_width) / 2.0;
                let position = offset + series as f32 * (bar_width + 1.0);
                let (length, lower) = ((end - zero).abs(), end.min(zero));

                if is_horizontal {
                    Bar {
                        x: lower,
                        y: position,
                        width: length,
                        height: bar_width,
                    }
                } else {
                    Bar {
                        x: position,
                        y: lower,
                        width: bar_width,
                        height: length,
                    }
                }
            })
            .collect();
        let selected = if active.is_closed {
            None
        } else {
            active
                .hover
                .or(active.focus.map(|index| index / series_count))
        };

        if let Some(index) = selected {
            let highlight = colors.surface_hover;

            pen.faded(active.alpha, |pen| {
                if is_horizontal {
                    pen.fill(x0, y0 + band * index as f32, x1 - x0, band, highlight);
                } else {
                    pen.fill(x0 + band * index as f32, y0, band, y1 - y0, highlight);
                }
            });
        }

        for &tick in &self.axis.ticks {
            let position = scale(tick);
            let text = (self.format_axis)(tick);

            if is_horizontal {
                pen.vline(position, y0, y1, colors.line);
                pen.text(
                    &text,
                    position,
                    y1 + 16.0,
                    TICK_FACE,
                    colors.ink_muted,
                    Anchor::Middle,
                );
            } else {
                pen.hline(x0, x1, position, colors.line);
                pen.text(
                    &text,
                    x0 - 8.0,
                    position + 4.0,
                    TICK_FACE,
                    colors.ink_muted,
                    Anchor::End,
                );
            }
        }

        if is_horizontal {
            pen.vline(zero, y0, y1, colors.line_strong);
        } else {
            pen.hline(x0, x1, zero, colors.line_strong);
        }

        for (index, bar) in bars.iter().enumerate() {
            let color = ink(colors, series_style(index % series_count).ink);

            pen.fill(bar.x, bar.y, bar.width, bar.height, color);
        }

        let label_size = if is_horizontal {
            18.0
        } else {
            self.max_length as f32 * 6.6 + 10.0
        };
        let label_step = (label_size / band.max(1.0)).ceil().max(1.0) as usize;

        for (index, category) in self.categories.iter().enumerate().step_by(label_step) {
            let middle = plot_start + band * (index as f32 + 0.5);

            if is_horizontal {
                let room = self.margin_left - 16.0;
                let text = if category.chars().count() as f32 * 6.6 > room {
                    let kept = ((room / 6.6).floor() as usize).saturating_sub(1);

                    format!("{}…", category.chars().take(kept).collect::<String>())
                } else {
                    category.to_string()
                };

                pen.text(
                    &text,
                    x0 - 8.0,
                    middle + 4.0,
                    LABEL_FACE,
                    colors.ink_muted,
                    Anchor::End,
                );
            } else {
                pen.text(
                    category,
                    middle,
                    y1 + 16.0,
                    LABEL_FACE,
                    colors.ink_muted,
                    Anchor::Middle,
                );
            }
        }

        paint_thresholds(
            pen,
            colors,
            &self.thresholds,
            scale,
            is_horizontal,
            [x0, x1, y0, y1],
        );

        if let Some(bar) = active.focus.and_then(|index| bars.get(index)) {
            pen.frame(
                bar.x - 4.0,
                bar.y - 4.0,
                bar.width.max(1.0) + 8.0,
                bar.height.max(1.0) + 8.0,
                2.0,
                colors.focus,
            );
        }

        if let Some(index) = selected.filter(|&index| index < count) {
            let group = &bars[index * series_count..(index + 1) * series_count];
            let rows: Vec<TipRow> = (0..series_count)
                .map(|series| TipRow {
                    series,
                    name: self.series[series].name.clone(),
                    value: self.write(series, index).to_string(),
                })
                .collect();
            let anchor = if is_horizontal {
                let right = group
                    .iter()
                    .map(|bar| bar.x + bar.width)
                    .fold(f32::NEG_INFINITY, f32::max);

                (right, y0 + band * index as f32)
            } else {
                let top = group.iter().map(|bar| bar.y).fold(f32::INFINITY, f32::min);

                (x0 + band * (index as f32 + 0.5), top - 8.0)
            };

            pen.faded(active.alpha, |pen| {
                paint_tip(
                    pen,
                    colors,
                    appearance,
                    &self.categories[index],
                    &rows,
                    Mark::Bar,
                    anchor,
                );
            });
        }

        Box::new(move |x, y| {
            let is_inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
            let along = if is_horizontal { y - y0 } else { x - x0 };

            (is_inside && band > 0.0)
                .then(|| (along / band).floor() as usize)
                .filter(|&index| index < count)
        })
    }
}
