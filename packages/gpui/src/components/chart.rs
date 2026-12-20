//! Parts shared by `BarChart`, `LineChart` and `Sparkline`: thresholds, legend, tooltip and the
//! hovered point.

use super::draw::{Anchor, Face, Pen};
use super::pointer::{memo, shows_focus};
use crate::core::charts::{SeriesInk, next_index, series_style};
use crate::shared::Glow;
use crate::strings::{Language, Strings};
use crate::theme::{ActiveTheme, Appearance};
use crate::tokens::{self, Colors};
use gpui::{
    App, ElementId, Entity, FontWeight, HitboxBehavior, Hsla, InteractiveElement, IntoElement,
    MouseDownEvent, MouseMoveEvent, Pixels, Role, SharedString, Window, canvas, div, prelude::*,
    px,
};
use std::rc::Rc;

pub(super) const TICK_FACE: Face = Face::new(tokens::FONT_MONO, 12.0, 16.0);
pub(super) const LABEL_FACE: Face = Face::new(tokens::FONT_SANS, 12.0, 16.0);
const THRESHOLD_FACE: Face = Face::new(tokens::FONT_SANS, 12.0, 16.0).weight(FontWeight::MEDIUM);

/// What a threshold line means. Status colours are used only here.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ThresholdTone {
    #[default]
    Danger,
    Success,
    Warning,
}

/// A dashed reference line, such as a goal or a limit.
#[derive(Clone, Debug)]
pub struct ChartThreshold {
    value: f64,
    label: Option<SharedString>,
    tone: ThresholdTone,
}

impl ChartThreshold {
    pub fn new(value: f64) -> Self {
        Self {
            value,
            label: None,
            tone: ThresholdTone::default(),
        }
    }

    /// Written next to the line. Default: the value.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn tone(mut self, tone: ThresholdTone) -> Self {
        self.tone = tone;
        self
    }

    pub(super) fn value(&self) -> f64 {
        self.value
    }
}

/// What the swatch of a series looks like.
#[derive(Clone, Copy, Eq, PartialEq)]
pub(super) enum Mark {
    Bar,
    Line,
}

pub(super) fn ink(colors: &Colors, ink: SeriesInk) -> Hsla {
    match ink {
        SeriesInk::Ink => colors.ink,
        SeriesInk::Muted => colors.ink_muted,
        SeriesInk::Subtle => colors.ink_subtle,
    }
}

fn tone_color(colors: &Colors, tone: ThresholdTone) -> Hsla {
    match tone {
        ThresholdTone::Danger => colors.danger,
        ThresholdTone::Success => colors.success,
        ThresholdTone::Warning => colors.warning,
    }
}

/// Returns the language of `chosen`, or of the built-in texts.
pub(super) fn language(chosen: Option<Language>, cx: &App) -> Language {
    chosen.unwrap_or_else(|| cx.global::<Strings>().language())
}

fn swatch(pen: &mut Pen, colors: &Colors, series: usize, mark: Mark, x: f32, y: f32) {
    let style = series_style(series);
    let color = ink(colors, style.ink);

    match mark {
        Mark::Bar => pen.fill(x, y, 8.0, 8.0, color),
        Mark::Line => pen.stroke(&[(x, y + 4.0), (x + 16.0, y + 4.0)], 2.0, color, style.dash),
    }
}

/// Returns the names of the series with their swatches, above a chart with more than one.
pub(super) fn legend(names: &[SharedString], mark: Mark, cx: &App) -> impl IntoElement {
    let colors = cx.theme().colors.clone();
    let width = if mark == Mark::Bar { 8.0 } else { 16.0 };

    div()
        .flex()
        .flex_wrap()
        .gap(tokens::SPACE_4)
        .mb(tokens::SPACE_2)
        .text_color(colors.ink_muted)
        .font_family(tokens::FONT_SANS)
        .text_size(px(12.0))
        .line_height(px(16.0))
        .children(names.iter().enumerate().map(|(index, name)| {
            let colors = colors.clone();

            div()
                .flex()
                .items_center()
                .gap(px(6.0))
                .child(
                    canvas(
                        |_, _, _| {},
                        move |bounds, _, window, cx| {
                            let mut pen = Pen::new(bounds, window, cx);

                            swatch(&mut pen, &colors, index, mark, 0.0, 0.0);
                        },
                    )
                    .flex_none()
                    .w(px(width))
                    .h(px(8.0)),
                )
                .child(name.clone())
        }))
}

/// Returns a dashed line at each threshold, with its label.
pub(super) fn paint_thresholds(
    pen: &mut Pen,
    colors: &Colors,
    thresholds: &[(ChartThreshold, String)],
    scale: impl Fn(f64) -> f32,
    is_horizontal: bool,
    plot: [f32; 4],
) {
    let [x0, x1, y0, y1] = plot;

    for (threshold, fallback) in thresholds {
        let color = tone_color(colors, threshold.tone);
        let position = scale(threshold.value);
        let text = threshold
            .label
            .as_ref()
            .map_or(fallback.as_str(), SharedString::as_ref);

        if is_horizontal {
            let is_end = position > x1 - text.chars().count() as f32 * 7.0 - 8.0;
            let (x, anchor) = if is_end {
                (position - 4.0, Anchor::End)
            } else {
                (position + 4.0, Anchor::Start)
            };

            dashed(pen, [(position, y0), (position, y1)], color);
            pen.text(text, x, y0 - 6.0, THRESHOLD_FACE, colors.ink_muted, anchor);
        } else {
            let is_below = position < y0 + 14.0;
            let y = if is_below {
                position + 13.0
            } else {
                position - 5.0
            };

            dashed(pen, [(x0, position), (x1, position)], color);
            pen.text(
                text,
                x1 - 4.0,
                y,
                THRESHOLD_FACE,
                colors.ink_muted,
                Anchor::End,
            );
        }
    }
}

fn dashed(pen: &mut Pen, [from, to]: [(f32, f32); 2], color: Hsla) {
    pen.stroke(&[from, to], 1.0, color, Some([4.0, 3.0]));
}

pub(super) struct TipRow {
    pub(super) series: usize,
    pub(super) name: SharedString,
    pub(super) value: String,
}

/// The square popover that reads out the values at a point. It opens to the left of `x` when
/// that is in the right half of the plot.
pub(super) fn paint_tip(
    pen: &mut Pen,
    colors: &Colors,
    appearance: Appearance,
    title: &str,
    rows: &[TipRow],
    mark: Mark,
    (x, y): (f32, f32),
) {
    let swatch_width = if mark == Mark::Bar { 8.0 } else { 16.0 };
    let mut content = pen.measure(title, LABEL_FACE);

    for row in rows {
        let name = pen.measure(&row.name, LABEL_FACE);
        let value = pen.measure(&row.value, TICK_FACE);

        content = content.max(swatch_width + 8.0 + name + 8.0 + value);
    }

    let width = (content + 26.0).max(120.0);
    let height = 2.0 + 16.0 + 16.0 + 4.0 + rows.len() as f32 * 16.0;
    let left = if x > pen.width() / 2.0 {
        x - 10.0 - width
    } else {
        x + 10.0
    };
    let top = y.max(0.0);
    let inner = left + 13.0;

    pen.shadow(left, top, width, height, &tokens::shadow_pop(appearance));
    pen.fill(left, top, width, height, colors.bg);
    pen.frame(left, top, width, height, 1.0, colors.line_strong);
    pen.text(
        title,
        inner,
        top + 9.0 + 12.5,
        LABEL_FACE,
        colors.ink_muted,
        Anchor::Start,
    );

    for (index, row) in rows.iter().enumerate() {
        let row_top = top + 9.0 + 20.0 + index as f32 * 16.0;
        let baseline = row_top + 12.5;

        swatch(pen, colors, row.series, mark, inner, row_top + 4.0);
        pen.text(
            &row.name,
            inner + swatch_width + 8.0,
            baseline,
            LABEL_FACE,
            colors.ink_muted,
            Anchor::Start,
        );
        pen.text(
            &row.value,
            left + width - 13.0,
            baseline,
            TICK_FACE,
            colors.ink,
            Anchor::End,
        );
    }
}

/// What the pointer and the keyboard have chosen in a chart.
#[derive(Clone, Copy, Default)]
struct ChartState {
    hover: Option<usize>,
    focus: usize,
    is_closed: bool,
    /// What the app was last told is shown in the popover.
    reported: Option<usize>,
}

impl ChartState {
    /// The category or point that the popover shows, if any.
    fn shown(&self, group: usize, has_focus: bool) -> Option<usize> {
        if self.is_closed {
            return None;
        }

        self.hover.or(has_focus.then(|| self.focus / group))
    }
}

pub(super) type ActiveHandler = Rc<dyn Fn(Option<usize>, &mut Window, &mut App)>;

/// Tells the app which category or point the popover shows now, when that changed.
fn report(
    state: &Entity<ChartState>,
    group: usize,
    has_focus: bool,
    handler: &Option<ActiveHandler>,
    window: &mut Window,
    cx: &mut App,
) {
    let Some(handler) = handler else {
        return;
    };
    let current = *state.read(cx);
    let shown = current.shown(group, has_focus);

    if shown != current.reported {
        state.update(cx, |state, _| state.reported = shown);
        handler(shown, window, cx);
    }
}

/// Which point or category a plot shows a popover for.
pub(super) struct Active {
    /// How much of the popover and the highlight shows, from 0 to 1, while they fade in.
    pub(super) alpha: f32,
    /// The one under the pointer.
    pub(super) hover: Option<usize>,
    /// The item that has keyboard focus.
    pub(super) focus: Option<usize>,
    /// Escape closed the popover.
    pub(super) is_closed: bool,
}

/// Turns a position in the plot, in points, into the index of the category or point there.
pub(super) type Hit = Box<dyn Fn(f32, f32) -> Option<usize>>;

type Paint = Box<dyn FnOnce(&mut Pen, &Active) -> Hit>;

/// The drawing area of a chart: a canvas that follows the pointer, and one tab stop that the
/// arrow keys move along the items.
pub(super) struct Plot {
    pub(super) id: ElementId,
    pub(super) height: f32,
    /// What a screen reader reads when the plot gets focus.
    pub(super) summary: SharedString,
    /// Every value, for a screen reader.
    pub(super) details: SharedString,
    /// What a screen reader reads for each item the keys can reach.
    pub(super) items: Vec<SharedString>,
    /// How many items belong to one category, which is how many series a bar chart has.
    pub(super) group: usize,
    pub(super) on_active: Option<ActiveHandler>,
    pub(super) paint: Paint,
}

impl Plot {
    pub(super) fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let state =
            window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| ChartState::default());
        let current = *state.read(cx);
        let count = self.items.len();
        let is_focused = shows_focus(&focus, true, window, cx) && count > 0;
        let item = current.focus.min(count.saturating_sub(1));

        if !focus.is_focused(window) && current.is_closed {
            state.update(cx, |state, _| state.is_closed = false);
        }

        let tip = memo::<Glow>((self.id.clone(), "tip"), window, cx);
        let active = Active {
            alpha: 1.0,
            hover: current.hover,
            focus: is_focused.then_some(item),
            is_closed: current.is_closed,
        };
        let label = if is_focused {
            self.items[item].clone()
        } else {
            self.summary
        };
        let paint = self.paint;
        let (group, on_active) = (self.group.max(1), self.on_active);
        let on_keys = state.clone();
        let on_move = state;
        let (key_focus, move_focus, key_handler, move_handler) =
            (focus.clone(), focus.clone(), on_active.clone(), on_active);

        div()
            .id(self.id)
            .relative()
            .w_full()
            .h(px(self.height))
            .role(Role::Image)
            .aria_label(label)
            .aria_description(self.details)
            .track_focus(&focus.tab_stop(true))
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();

                if key == "escape" {
                    on_keys.update(cx, |state, cx| {
                        state.is_closed = true;
                        state.hover = None;
                        cx.notify();
                    });
                } else if let Some(next) = next_index(key, item, count).filter(|_| count > 0) {
                    on_keys.update(cx, |state, cx| {
                        state.is_closed = false;
                        state.focus = next;
                        cx.notify();
                    });
                    cx.stop_propagation();
                } else {
                    return;
                }

                let has_focus = key_focus.is_focused(window);

                report(&on_keys, group, has_focus, &key_handler, window, cx);
            })
            .child(
                canvas(
                    move |bounds, window, _| {
                        (bounds, window.insert_hitbox(bounds, HitboxBehavior::Normal))
                    },
                    move |_, (bounds, hitbox), window, cx| {
                        let is_open =
                            !active.is_closed && (active.hover.is_some() || active.focus.is_some());
                        let alpha = tip.borrow_mut().appear(is_open, window, cx);
                        let active = Active { alpha, ..active };
                        let hit: Rc<Hit> =
                            Rc::new(paint(&mut Pen::new(bounds, window, cx), &active));
                        let pick = {
                            let hit = hit.clone();
                            let state = on_move.clone();
                            let (move_focus, move_handler) =
                                (move_focus.clone(), move_handler.clone());

                            move |position: gpui::Point<Pixels>,
                                  window: &mut Window,
                                  cx: &mut App| {
                                let local = position - bounds.origin;
                                let next = hitbox
                                    .is_hovered(window)
                                    .then(|| hit(f32::from(local.x), f32::from(local.y)))
                                    .flatten();

                                state.update(cx, |state, cx| {
                                    if state.hover != next || (next.is_some() && state.is_closed) {
                                        state.hover = next;
                                        state.is_closed &= next.is_none();
                                        cx.notify();
                                    }
                                });

                                let has_focus = move_focus.is_focused(window);

                                report(&state, group, has_focus, &move_handler, window, cx);
                            }
                        };
                        let press = pick.clone();

                        window.on_mouse_event(move |event: &MouseMoveEvent, phase, window, cx| {
                            if phase.bubble() {
                                pick(event.position, window, cx);
                            }
                        });
                        window.on_mouse_event(move |event: &MouseDownEvent, phase, window, cx| {
                            if phase.bubble() {
                                press(event.position, window, cx);
                            }
                        });
                    },
                )
                .absolute()
                .top_0()
                .left_0()
                .size_full(),
            )
    }
}
