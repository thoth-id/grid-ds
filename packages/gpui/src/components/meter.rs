use super::draw::{Anchor, Face, Pen};
use super::orientation::Orientation;
use super::pointer::{memo, shows_focus};
use crate::core::audio::{PeakMark, PeakTracker, clamp, db_text, fixed};
use crate::shared::{Fade, focus_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    App, CursorStyle, ElementId, IntoElement, RenderOnce, Role, SharedString, Window, canvas, div,
    prelude::*, px,
};
use std::rc::Rc;
use std::time::Instant;

const LABEL_FACE: Face = Face::new(tokens::FONT_MONO, 11.0, 12.0);

/// A level for one channel, or a pair for stereo.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum MeterValue {
    Mono(f32),
    Stereo(f32, f32),
}

impl MeterValue {
    fn channels(self) -> Vec<f32> {
        match self {
            Self::Mono(level) => vec![level],
            Self::Stereo(left, right) => vec![left, right],
        }
    }
}

impl From<f32> for MeterValue {
    fn from(level: f32) -> Self {
        Self::Mono(level)
    }
}

impl From<[f32; 2]> for MeterValue {
    fn from([left, right]: [f32; 2]) -> Self {
        Self::Stereo(left, right)
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum MeterUnit {
    /// Decibels, from -60 to 0 unless `min` and `max` say otherwise.
    #[default]
    Db,
    /// A level from 0 to 1.
    Linear,
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum PeakStyle {
    /// The peak lights a cell.
    #[default]
    Cell,
    /// A 1px line that holds the maximum, for 1.5s by default, then falls.
    Tick,
}

type Source = Rc<dyn Fn() -> MeterValue>;
type ResetHandler = Rc<dyn Fn(&mut Window, &mut App)>;

#[derive(Default)]
struct Memo {
    tracker: PeakTracker,
    started: Option<Instant>,
    is_clipped: bool,
}

impl Memo {
    fn now_ms(&mut self) -> f64 {
        self.started
            .get_or_insert_with(Instant::now)
            .elapsed()
            .as_secs_f64()
            * 1000.0
    }
}

/// Segmented level meter: square cells split by 1px gaps, vertical or horizontal, mono or
/// stereo. The app pushes new values, or gives a `source` that is read on every frame, and the
/// meter animates only the peak marker, which holds for 1.2s and then falls.
///
/// Cells are `ink` while normal, `warning` above `warn_at` and `danger` above `clip_at`. The
/// colour tells the level state, so keep a numeric readout next to it when it matters.
#[derive(IntoElement)]
pub struct Meter {
    id: ElementId,
    clip: bool,
    clip_at: Option<f32>,
    label: Option<SharedString>,
    labels: bool,
    length: Option<f32>,
    max: Option<f32>,
    min: Option<f32>,
    on_clip_reset: Option<ResetHandler>,
    orientation: Orientation,
    peak: bool,
    peak_decay: f32,
    peak_hold: Option<f32>,
    peak_style: PeakStyle,
    segments: Option<usize>,
    source: Option<Source>,
    thickness: f32,
    unit: MeterUnit,
    value: MeterValue,
    warn_at: Option<f32>,
}

impl Meter {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            clip: false,
            clip_at: None,
            label: None,
            labels: false,
            length: None,
            max: None,
            min: None,
            on_clip_reset: None,
            orientation: Orientation::Vertical,
            peak: true,
            peak_decay: 0.5,
            peak_hold: None,
            peak_style: PeakStyle::Cell,
            segments: None,
            source: None,
            thickness: 10.0,
            unit: MeterUnit::Db,
            value: MeterValue::Mono(f32::NEG_INFINITY),
            warn_at: None,
        }
    }

    /// Adds a small lamp at the end of the meter. It turns `danger` when the level reaches
    /// `max` and stays lit until it is clicked.
    pub fn clip(mut self, clip: bool) -> Self {
        self.clip = clip;
        self
    }

    /// Sets the level where cells turn `danger`. Default -3 dB, or 0.92 for a linear meter.
    pub fn clip_at(mut self, clip_at: f32) -> Self {
        self.clip_at = Some(clip_at);
        self
    }

    /// Names the meter for screen readers. Default "Level".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Shows L and R beside a stereo meter.
    pub fn labels(mut self, labels: bool) -> Self {
        self.labels = labels;
        self
    }

    /// In px. Default 160 vertical, 200 horizontal.
    pub fn length(mut self, length: f32) -> Self {
        self.length = Some(length);
        self
    }

    /// Default 0 dB, or 1.
    pub fn max(mut self, max: f32) -> Self {
        self.max = Some(max);
        self
    }

    /// Default -60 dB, or 0.
    pub fn min(mut self, min: f32) -> Self {
        self.min = Some(min);
        self
    }

    /// Runs when the clip lamp is clicked.
    pub fn on_clip_reset(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_clip_reset = Some(Rc::new(handler));
        self
    }

    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    /// Sets whether a marker holds the highest level. Default true.
    pub fn peak(mut self, peak: bool) -> Self {
        self.peak = peak;
        self
    }

    /// Sets how fast the peak falls, in fractions of the range per second. Default 0.5.
    pub fn peak_decay(mut self, peak_decay: f32) -> Self {
        self.peak_decay = peak_decay;
        self
    }

    /// Sets how long the peak holds, in ms. Default 1200, or 1500 for a tick.
    pub fn peak_hold(mut self, peak_hold: f32) -> Self {
        self.peak_hold = Some(peak_hold);
        self
    }

    pub fn peak_style(mut self, peak_style: PeakStyle) -> Self {
        self.peak_style = peak_style;
        self
    }

    /// Sets how many cells a channel has. Default 24 vertical, 32 horizontal.
    pub fn segments(mut self, segments: usize) -> Self {
        self.segments = Some(segments.max(1));
        self
    }

    /// Reads the level on every frame instead of taking `value`, and keeps drawing frames while
    /// the meter is on screen. Use it for audio levels that change faster than the app renders.
    pub fn source(mut self, source: impl Fn() -> MeterValue + 'static) -> Self {
        self.source = Some(Rc::new(source));
        self
    }

    /// In px. Default 10.
    pub fn thickness(mut self, thickness: f32) -> Self {
        self.thickness = thickness;
        self
    }

    pub fn unit(mut self, unit: MeterUnit) -> Self {
        self.unit = unit;
        self
    }

    /// Sets a number for mono, `[left, right]` for stereo.
    pub fn value(mut self, value: impl Into<MeterValue>) -> Self {
        self.value = value.into();
        self
    }

    /// Sets where cells turn `warning`. Default -12 dB, or 0.7 for a linear meter.
    pub fn warn_at(mut self, warn_at: f32) -> Self {
        self.warn_at = Some(warn_at);
        self
    }
}

/// The geometry and the colours that the cells of a meter are drawn with.
struct Scale {
    clip: f32,
    count: usize,
    max: f32,
    min: f32,
    warn: f32,
}

impl Scale {
    fn fraction(&self, level: f32) -> f32 {
        clamp((level - self.min) / (self.max - self.min), 0.0, 1.0)
    }

    fn lit(&self, fraction: f32) -> usize {
        (fraction * self.count as f32 - 1e-9).ceil().max(0.0) as usize
    }

    /// Returns the start and size of a cell along the length, with a 1px gap between cells.
    fn span(&self, index: usize, length: f32) -> (f32, f32) {
        let pitch = (length + 1.0) / self.count as f32;
        let start = (index as f32 * pitch).round();
        let end = ((index + 1) as f32 * pitch - 1.0).round();

        (start, (end - start).max(1.0))
    }

    fn zone(&self, index: usize) -> Zone {
        let position = (index + 1) as f32 / self.count as f32;

        if position > self.clip + 1e-9 {
            Zone::Clip
        } else if position > self.warn + 1e-9 {
            Zone::Warn
        } else {
            Zone::Normal
        }
    }
}

#[derive(Clone, Copy, Eq, PartialEq)]
enum Zone {
    Normal,
    Warn,
    Clip,
}

fn cell_color(colors: &Colors, zone: Zone, is_on: bool, is_peak: bool) -> gpui::Hsla {
    match (zone, is_on, is_peak) {
        (Zone::Normal, true, _) => colors.ink,
        (Zone::Warn, true, _) | (Zone::Warn, false, true) => colors.warning,
        (Zone::Clip, true, _) | (Zone::Clip, false, true) => colors.danger,
        (Zone::Normal, false, true) => colors.ink_muted,
        (Zone::Warn, false, false) => colors.warning_bg,
        (Zone::Clip, false, false) => colors.danger_bg,
        (Zone::Normal, false, false) => colors.surface_pressed,
    }
}

impl RenderOnce for Meter {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let is_db = self.unit == MeterUnit::Db;
        let is_vertical = self.orientation.is_vertical();
        let min = self.min.unwrap_or(if is_db { -60.0 } else { 0.0 });
        let max = self.max.unwrap_or(if is_db { 0.0 } else { 1.0 });
        let count = self.segments.unwrap_or(if is_vertical { 24 } else { 32 });
        let scale = Scale {
            clip: 0.0,
            count,
            max,
            min,
            warn: 0.0,
        };
        let scale = Scale {
            clip: scale.fraction(self.clip_at.unwrap_or(if is_db { -3.0 } else { 0.92 })),
            warn: scale.fraction(self.warn_at.unwrap_or(if is_db { -12.0 } else { 0.7 })),
            ..scale
        };
        let length = self
            .length
            .unwrap_or(if is_vertical { 160.0 } else { 200.0 });
        let thickness = self.thickness;
        let memo = memo::<Memo>((self.id.clone(), "memo"), window, cx);
        let initial = match &self.source {
            Some(source) => source(),
            None => self.value,
        };
        let channels = initial.channels();
        let top = channels.iter().copied().fold(f32::NEG_INFINITY, f32::max);
        let hits_max = |level: f32| level >= max - (max - min) * 0.002;

        if self.clip && hits_max(top) {
            memo.borrow_mut().is_clipped = true;
        }

        let is_stereo = channels.len() > 1;
        let names = [cx.text(Text::AudioLeft), cx.text(Text::AudioRight)];
        let format = |level: f32| -> String {
            if is_db {
                db_text(level, min)
            } else {
                fixed(level, 2)
            }
        };
        let readout: Vec<String> = channels
            .iter()
            .enumerate()
            .map(|(index, &level)| {
                if is_stereo {
                    format!("{} {}", names[index], format(level))
                } else {
                    format(level)
                }
            })
            .collect();
        let label = self.label.unwrap_or_else(|| cx.text(Text::MeterLabel));
        let value_now = (clamp(top, min, max) * 100.0).round() / 100.0;
        let has_labels = self.labels && is_stereo;
        let label_width = 6.6;
        // A horizontal row with labels is as tall as the 12px label line, as in the React meter.
        let row = if has_labels && !is_vertical {
            thickness.max(12.0)
        } else {
            thickness
        };
        let (width, height) = if is_vertical {
            (
                channels.len() as f32 * thickness + (channels.len() - 1) as f32,
                length + if has_labels { 16.0 } else { 0.0 },
            )
        } else {
            (
                length + if has_labels { label_width + 4.0 } else { 0.0 },
                channels.len() as f32 * row + (channels.len() - 1) as f32,
            )
        };
        let hold = self.peak_hold.map_or(
            if self.peak_style == PeakStyle::Tick {
                1500.0
            } else {
                1200.0
            },
            f64::from,
        );
        let (has_peak, is_tick, decay) = (
            self.peak,
            self.peak_style == PeakStyle::Tick,
            self.peak_decay,
        );
        let source = self.source;
        let live = source.is_some();
        let paint_memo = memo.clone();
        let paint_colors = colors.clone();
        let paint_names = names.clone();

        let body = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                let levels = source
                    .as_ref()
                    .map_or(initial, |source| source())
                    .channels();
                let fractions: Vec<f32> =
                    levels.iter().map(|&level| scale.fraction(level)).collect();
                let mut busy = live;
                let mut memo = paint_memo.borrow_mut();

                if live
                    && levels.iter().copied().fold(f32::NEG_INFINITY, f32::max)
                        >= max - (max - min) * 0.002
                {
                    memo.is_clipped = true;
                }

                if has_peak {
                    let now = memo.now_ms();

                    memo.tracker.push(&fractions, now);
                    busy |= memo.tracker.advance(&fractions, now, hold, decay);
                }

                let mut pen = Pen::new(bounds, window, cx);

                for (channel, &fraction) in fractions.iter().enumerate() {
                    let step = channel as f32 * (row + 1.0);
                    let (x, y) = if is_vertical {
                        (step, 0.0)
                    } else {
                        (
                            if has_labels { label_width + 4.0 } else { 0.0 },
                            step + (row - thickness) / 2.0,
                        )
                    };
                    let lit = scale.lit(fraction);
                    let mark = has_peak
                        .then(|| memo.tracker.mark(channel, fraction, count, is_tick))
                        .flatten();

                    for index in 0..count {
                        let (start, size) = scale.span(index, length);
                        let is_peak = mark == Some(PeakMark::Cell(index));
                        let color =
                            cell_color(&paint_colors, scale.zone(index), index < lit, is_peak);

                        if is_vertical {
                            pen.fill(x, y + length - start - size, thickness, size, color);
                        } else {
                            pen.fill(x + start, y, size, thickness, color);
                        }
                    }

                    if let Some(PeakMark::Tick(peak)) = mark {
                        if is_vertical {
                            pen.fill(
                                x,
                                y + length - peak * length - 1.0,
                                thickness,
                                1.0,
                                paint_colors.ink,
                            );
                        } else {
                            pen.fill(x + peak * length, y, 1.0, thickness, paint_colors.ink);
                        }
                    }

                    if has_labels {
                        let name = &paint_names[channel];

                        if is_vertical {
                            pen.text(
                                name,
                                x + thickness / 2.0,
                                length + 4.0 + 9.5,
                                LABEL_FACE,
                                paint_colors.ink_muted,
                                Anchor::Middle,
                            );
                        } else {
                            pen.text(
                                name,
                                0.0,
                                y + thickness / 2.0 + 4.0,
                                LABEL_FACE,
                                paint_colors.ink_muted,
                                Anchor::Start,
                            );
                        }
                    }
                }

                drop(memo);

                if busy {
                    pen.window.request_animation_frame();
                }
            },
        )
        .w(px(width))
        .h(px(height));

        let meter = div()
            .id((self.id.clone(), "meter"))
            .role(Role::Meter)
            .aria_label(label.clone())
            .aria_numeric_value(f64::from(value_now))
            .aria_min_numeric_value(f64::from(min))
            .aria_max_numeric_value(f64::from(max))
            .aria_value(readout.join(", "))
            .flex_none()
            .child(body);

        if !self.clip {
            return meter.into_any_element();
        }

        let is_clipped = memo.borrow().is_clipped;
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let key = if is_clipped {
            Text::MeterClipped
        } else {
            Text::MeterClip
        };
        let lamp_label = cx.text_with(key, &[("label", &label)]);
        let (idle, hover, on) = (colors.surface_pressed, colors.line_strong, colors.danger);
        let on_reset = self.on_clip_reset;
        let shows = shows_focus(&focus, true, window, cx);
        let fade = Fade::keyed(
            (self.id.clone(), "clip-fade"),
            usize::from(is_clipped),
            window,
            cx,
        );
        let lamp = fade
            .track(div().id((self.id.clone(), "clip")))
            .role(Role::Button)
            .aria_label(lamp_label)
            .relative()
            .flex_none()
            .track_focus(&focus.tab_stop(true))
            .cursor(CursorStyle::PointingHand)
            .bg(fade.color(if is_clipped {
                [on; 3]
            } else {
                [idle, hover, hover]
            }))
            .when(is_vertical, |lamp| lamp.h(px(6.0)).w(px(width)))
            .when(!is_vertical, |lamp| lamp.w(px(6.0)).h(px(height)))
            .on_click(move |_, window, cx| {
                memo.borrow_mut().is_clipped = false;
                window.refresh();

                if let Some(handler) = &on_reset {
                    handler(window, cx);
                }
            })
            .when(shows, |lamp| lamp.child(focus_ring(px(0.0), cx)));

        div()
            .flex()
            .flex_none()
            .gap(px(2.0))
            .when(is_vertical, |wrap| wrap.flex_col_reverse())
            .child(meter)
            .child(lamp)
            .into_any_element()
    }
}
