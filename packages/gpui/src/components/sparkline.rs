use super::chart::language;
use super::draw::Pen;
use crate::core::charts::format_number;
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ElementId, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window, canvas, div,
    prelude::*, px,
};
use std::rc::Rc;

const PADDING: f32 = 3.0;

type Format = Rc<dyn Fn(f64) -> SharedString>;

/// A small trend line with no axes, for a metric card or a table row. It fills the width of its
/// container, and its scale is the range of its own data: compare shapes, not heights.
#[derive(IntoElement)]
pub struct Sparkline {
    id: ElementId,
    data: Vec<f64>,
    format: Option<Format>,
    height: f32,
    label: Option<SharedString>,
    language: Option<Language>,
    show_last: bool,
}

impl Sparkline {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            data: Vec::new(),
            format: None,
            height: 32.0,
            label: None,
            language: None,
            show_last: false,
        }
    }

    /// Sets the numbers, oldest first.
    pub fn data(mut self, data: impl IntoIterator<Item = f64>) -> Self {
        self.data = data.into_iter().filter(|value| value.is_finite()).collect();
        self
    }

    /// Writes the numbers of the label and of the last value. Default: grouped by language.
    pub fn format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Some(Rc::new(format));
        self
    }

    /// In px. Default 32.
    pub fn height(mut self, height: f32) -> Self {
        self.height = height;
        self
    }

    /// Names the metric for screen readers, which hear "Revenue: 12 points, last 41,000, ...".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the language of grouped numbers and dates. Default: the language of the built-in texts.
    pub fn language(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Adds a square dot on the last point and writes its value beside the line.
    pub fn show_last(mut self, show_last: bool) -> Self {
        self.show_last = show_last;
        self
    }
}

impl RenderOnce for Sparkline {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let language = language(self.language, cx);
        let format = self
            .format
            .unwrap_or_else(|| Rc::new(move |value| format_number(value, language).into()));
        let count = self.data.len();
        let low = self.data.iter().copied().fold(f64::INFINITY, f64::min);
        let high = self.data.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let last = self.data.last().copied();
        let summary: SharedString = match last {
            None => cx.text(Text::ChartsNoData),
            Some(last) => {
                let text = if count == 1 {
                    Text::ChartsSparkline.singular()
                } else {
                    Text::ChartsSparkline
                };

                cx.text_with(
                    text,
                    &[
                        ("n", &count),
                        ("last", &format(last)),
                        ("lowest", &format(low)),
                        ("highest", &format(high)),
                    ],
                )
            }
        };
        let label = match &self.label {
            Some(label) => format!("{label}: {summary}").into(),
            None => summary,
        };
        let data = self.data;
        let height = self.height;
        let span = if high == low { 1.0 } else { high - low };
        let ink = colors.ink;

        div()
            .id(self.id)
            .role(Role::Image)
            .aria_label(label)
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .min_w_0()
            .child(
                canvas(
                    |_, _, _| {},
                    move |bounds, _, window, cx| {
                        let mut pen = Pen::new(bounds, window, cx);
                        let width = pen.width();
                        let x = |index: usize| {
                            if data.len() < 2 {
                                PADDING
                            } else {
                                PADDING
                                    + index as f32 * (width - PADDING * 2.0)
                                        / (data.len() - 1) as f32
                            }
                        };
                        let y = |value: f64| {
                            if high == low {
                                height / 2.0
                            } else {
                                height
                                    - PADDING
                                    - ((value - low) / span) as f32 * (height - PADDING * 2.0)
                            }
                        };
                        let points: Vec<(f32, f32)> = data
                            .iter()
                            .enumerate()
                            .map(|(index, &value)| (x(index), y(value)))
                            .collect();

                        pen.stroke(&points, 1.5, ink, None);

                        if let (true, Some(&(dot_x, dot_y))) = (self.show_last, points.last()) {
                            pen.fill(dot_x - 2.5, dot_y - 2.5, 5.0, 5.0, ink);
                        }
                    },
                )
                .flex_1()
                .min_w_0()
                .w_full()
                .h(px(height)),
            )
            .when_some(last.filter(|_| self.show_last), |spark, last| {
                spark.child(
                    div()
                        .flex_none()
                        .text_color(colors.ink)
                        .font_family(tokens::FONT_MONO)
                        .font_weight(FontWeight::MEDIUM)
                        .text_size(px(13.0))
                        .line_height(px(16.0))
                        .child(format(last)),
                )
            })
    }
}
