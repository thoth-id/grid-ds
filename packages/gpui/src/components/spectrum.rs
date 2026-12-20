use super::draw::{Anchor, Face, Pen};
use crate::core::audio::{bands, clamp, db_text};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ElementId, IntoElement, RenderOnce, Role, SharedString, Window, canvas, div, prelude::*,
    px,
};
use std::rc::Rc;

const FACE: Face = Face::new(tokens::FONT_MONO, 11.0, 12.0);

/// The room left of the plot for the level labels, and the one under it for the frequencies.
const LEFT: f32 = 34.0;
const TOP: f32 = 6.0;
const BELOW: f32 = 20.0;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum SpectrumMode {
    /// One bar for each band.
    #[default]
    Bars,
    /// One line through the bands.
    Line,
}

/// A frequency analyser on a log axis, with ink bars or a line over gridlines. The level axis is
/// in dB.
///
/// Give it `bins`, in dB from low to high frequency and spread linearly up to half the sample
/// rate, as an analyser node reports them, or a `source` that is read on every frame, which
/// keeps the spectrum redrawing while it is on screen.
#[derive(IntoElement)]
pub struct Spectrum {
    id: ElementId,
    bands: Option<usize>,
    bins: Vec<f32>,
    f_max: f32,
    f_min: f32,
    height: f32,
    label: Option<SharedString>,
    max: f32,
    min: f32,
    mode: SpectrumMode,
    sample_rate: f32,
    source: Option<Rc<dyn Fn() -> Vec<f32>>>,
}

impl Spectrum {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            bands: None,
            bins: Vec::new(),
            f_max: 20000.0,
            f_min: 20.0,
            height: 160.0,
            label: None,
            max: 0.0,
            min: -80.0,
            mode: SpectrumMode::Bars,
            sample_rate: 48000.0,
            source: None,
        }
    }

    /// Sets how many bands the bins are folded into. Default 48 for bars, 120 for a line.
    pub fn bands(mut self, bands: usize) -> Self {
        self.bands = Some(bands.max(1));
        self
    }

    pub fn bins(mut self, bins: impl IntoIterator<Item = f32>) -> Self {
        self.bins = bins.into_iter().collect();
        self
    }

    /// Sets the highest frequency, in Hz. Default 20000, or half the sample rate when lower.
    pub fn f_max(mut self, f_max: f32) -> Self {
        self.f_max = f_max;
        self
    }

    /// Sets the lowest frequency, in Hz. Default 20.
    pub fn f_min(mut self, f_min: f32) -> Self {
        self.f_min = f_min;
        self
    }

    /// Sets the height of the plot in px. Default 160.
    pub fn height(mut self, height: f32) -> Self {
        self.height = height;
        self
    }

    /// Names the spectrum for screen readers, which read it with the loudest frequency.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the top of the level axis, in dB. Default 0.
    pub fn max(mut self, max: f32) -> Self {
        self.max = max;
        self
    }

    /// Sets the bottom of the level axis, in dB. Default -80.
    pub fn min(mut self, min: f32) -> Self {
        self.min = min;
        self
    }

    pub fn mode(mut self, mode: SpectrumMode) -> Self {
        self.mode = mode;
        self
    }

    /// Default 48000.
    pub fn sample_rate(mut self, sample_rate: f32) -> Self {
        self.sample_rate = sample_rate;
        self
    }

    /// Reads the bins on every frame instead of taking `bins`, and keeps drawing frames while the
    /// spectrum is on screen.
    pub fn source(mut self, source: impl Fn() -> Vec<f32> + 'static) -> Self {
        self.source = Some(Rc::new(source));
        self
    }
}

/// The most level lines a plot draws, for a range that is far wider than the default.
const MAX_ROWS: usize = 64;

fn frequency_text(frequency: f32) -> String {
    if frequency >= 1000.0 {
        format!("{:.1} kHz", frequency / 1000.0)
    } else {
        format!("{} Hz", frequency.round())
    }
}

impl RenderOnce for Spectrum {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let (min, max) = if self.min.is_finite() && self.max.is_finite() && self.min < self.max {
            (self.min, self.max)
        } else {
            (-80.0, 0.0)
        };
        let is_line = self.mode == SpectrumMode::Line;
        let is_live = self.source.is_some();
        let bins = self.source.as_ref().map_or(self.bins, |source| source());
        let max_frequency = self.f_max.min(self.sample_rate / 2.0);
        let min_frequency = self.f_min;
        let count = self.bands.unwrap_or(if is_line { 120 } else { 48 });
        let values = if bins.len() > 1 {
            bands(
                &bins,
                self.sample_rate,
                count,
                min_frequency,
                max_frequency,
                min,
            )
        } else {
            Vec::new()
        };
        let highest =
            values.iter().enumerate().fold(
                0,
                |best, (index, &value)| if value > values[best] { index } else { best },
            );
        let summary = match values.get(highest) {
            Some(&level) if level > min => {
                let frequency = min_frequency
                    * (max_frequency / min_frequency).powf((highest as f32 + 0.5) / count as f32);

                cx.text_with(
                    Text::SpectrumPeak,
                    &[
                        ("freq", &frequency_text(frequency)),
                        ("level", &db_text(level, min - 1.0)),
                    ],
                )
            }
            _ => cx.text(Text::SpectrumNone),
        };
        let name = self.label.unwrap_or_else(|| cx.text(Text::SpectrumLabel));
        let label = cx.text_with(
            Text::SpectrumSummary,
            &[("label", &name), ("summary", &summary)],
        );
        let height = self.height;
        let span = (max_frequency / min_frequency).ln();
        let along = move |frequency: f32| (frequency / min_frequency).ln() / span;
        let fraction = move |level: f32| clamp((level - min) / (max - min), 0.0, 1.0);
        let frequencies: Vec<f32> = [100.0, 1000.0, 10000.0]
            .into_iter()
            .filter(|&frequency| frequency > min_frequency && frequency < max_frequency)
            .collect();
        let mut rows = Vec::new();
        let mut level = max;

        while level >= min && rows.len() < MAX_ROWS {
            rows.push(level);
            level -= 20.0;
        }

        let (line, ink, muted, bg) = (colors.line, colors.ink, colors.ink_muted, colors.bg);
        let plot = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                let mut pen = Pen::new(bounds, window, cx);
                let width = pen.width();
                let (inner_x, inner_y) = (LEFT + 1.0, TOP + 1.0);
                let (inner_width, inner_height) = (width - LEFT - 2.0, height - 2.0);

                pen.fill(LEFT, TOP, width - LEFT, height, bg);
                pen.frame(LEFT, TOP, width - LEFT, height, 1.0, line);

                for &level in &rows {
                    let y = inner_y + (1.0 - fraction(level)) * inner_height;

                    pen.hline(inner_x, inner_x + inner_width, y, line);
                    pen.text(
                        &format!("{level}"),
                        LEFT - 6.0,
                        FACE.baseline(TOP + (1.0 - fraction(level)) * height - 6.0),
                        FACE,
                        muted,
                        Anchor::End,
                    );
                }

                for &frequency in &frequencies {
                    let x = inner_x + along(frequency) * inner_width;
                    let text = if frequency >= 1000.0 {
                        format!("{}k", frequency / 1000.0)
                    } else {
                        format!("{frequency}")
                    };

                    pen.vline(x, inner_y, inner_y + inner_height, line);
                    pen.text(
                        &text,
                        LEFT + along(frequency) * (width - LEFT),
                        FACE.baseline(TOP + height + 4.0),
                        FACE,
                        muted,
                        Anchor::Middle,
                    );
                }

                if is_line {
                    let points: Vec<(f32, f32)> = values
                        .iter()
                        .enumerate()
                        .map(|(index, &level)| {
                            (
                                inner_x + (index as f32 + 0.5) / count as f32 * inner_width,
                                inner_y + (1.0 - fraction(level)) * inner_height,
                            )
                        })
                        .collect();

                    pen.stroke(&points, 1.5, ink, None);
                } else {
                    let unit = inner_width / 1000.0;

                    for (index, &level) in values.iter().enumerate() {
                        let size = fraction(level) * inner_height;

                        pen.fill(
                            inner_x + (index as f32 * 1000.0 / count as f32 + 0.75) * unit,
                            inner_y + inner_height - size,
                            (1000.0 / count as f32 - 1.5) * unit,
                            size,
                            ink,
                        );
                    }
                }

                if is_live {
                    pen.window.request_animation_frame();
                }
            },
        )
        .w_full()
        .h(px(TOP + height + BELOW));

        div()
            .id(self.id)
            .role(Role::Image)
            .aria_label(label)
            .w_full()
            .child(plot)
    }
}
