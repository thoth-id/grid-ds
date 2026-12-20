use super::draw::{Anchor, Face, Pen};
use super::meter::{Meter, MeterUnit, MeterValue};
use super::orientation::Orientation;
use super::pointer::{Gesture, PointerHandler, Touch, bounds_slot, follow, memo, shows_focus};
use crate::core::audio::{clamp, db_text, from_frac, key_value, snap, stops, to_frac};
use crate::shared::{Fade, Glow};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, HitboxBehavior, IntoElement, MouseButton, RenderOnce, Role,
    SharedString, Window, accesskit, canvas, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(f32, &mut Window, &mut App)>;
type MeterOptions = Box<dyn Fn(Meter) -> Meter>;

const TICK_FACE: Face = Face::new(tokens::FONT_MONO, 11.0, 12.0);
const PERCENT_TICKS: [f32; 5] = [0.0, 25.0, 50.0, 75.0, 100.0];
const DB_TICKS: [f32; 5] = [0.0, -6.0, -12.0, -24.0, -40.0];

/// How long the cap is across the track, and how thick along it.
const CAP_ACROSS: f32 = 24.0;
const CAP_ALONG: f32 = 14.0;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FaderUnit {
    /// Decibels, from -60 to +6 and a readout such as -6.0 dB.
    #[default]
    Db,
    /// 0 to 100 in steps of 1, with evenly spaced ticks and a readout such as 60%.
    Percent,
}

#[derive(Default)]
struct Drag {
    at: f32,
    fraction: f32,
    is_active: bool,
}

/// A volume slider with a square cap and a scale in IBM Plex Mono, and an optional [`Meter`]
/// beside the track.
///
/// The ticks are spaced evenly, so the travel is finer near 0 dB, like a real fader. Click the
/// track to jump, drag the cap to move it (Shift for fine control), use the arrow keys for one
/// step, Page Up and Page Down for ten, Home and End for the ends, and double click to reset.
#[derive(IntoElement)]
pub struct Fader {
    id: ElementId,
    default_value: Option<f32>,
    disabled: bool,
    is_compact: bool,
    is_dimmed: bool,
    format: Option<Box<dyn Fn(f32) -> SharedString>>,
    label: Option<SharedString>,
    length: Option<f32>,
    max: Option<f32>,
    meter: Option<MeterValue>,
    meter_options: Option<MeterOptions>,
    min: Option<f32>,
    on_value_change: Option<ChangeHandler>,
    orientation: Orientation,
    show_value: bool,
    step: Option<f32>,
    ticks: Option<Vec<f32>>,
    unit: FaderUnit,
    value: Option<f32>,
}

impl Fader {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            default_value: None,
            disabled: false,
            is_compact: false,
            is_dimmed: false,
            format: None,
            label: None,
            length: None,
            max: None,
            meter: None,
            meter_options: None,
            min: None,
            on_value_change: None,
            orientation: Orientation::Vertical,
            show_value: true,
            step: None,
            ticks: None,
            unit: FaderUnit::Db,
            value: None,
        }
    }

    /// Sets where a double click resets the value. Default 0 dB, or `min` when 0 is out of range.
    pub fn default_value(mut self, default_value: f32) -> Self {
        self.default_value = Some(default_value);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Sets a horizontal fader for a table cell: no scale, a tighter body and the readout right
    /// aligned.
    pub fn compact(mut self, compact: bool) -> Self {
        self.is_compact = compact;
        self
    }

    /// Fades the track and the meter and mutes the colours of the scale, for a muted channel.
    pub fn dimmed(mut self, dimmed: bool) -> Self {
        self.is_dimmed = dimmed;
        self
    }

    /// Overrides the readout in both units.
    pub fn format(mut self, format: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.format = Some(Box::new(format));
        self
    }

    /// Names the slider for screen readers. Give every fader the name of its channel.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the length of the track in px. Default 200 vertical, 240 horizontal.
    pub fn length(mut self, length: f32) -> Self {
        self.length = Some(length);
        self
    }

    /// Default +6 dB, or 100.
    pub fn max(mut self, max: f32) -> Self {
        self.max = Some(max);
        self
    }

    /// Draws a [`Meter`] beside the track: a level in dB, or `[left, right]`.
    pub fn meter(mut self, meter: impl Into<MeterValue>) -> Self {
        self.meter = Some(meter.into());
        self
    }

    /// Changes the options of the meter drawn by [`Fader::meter`].
    pub fn meter_options(mut self, options: impl Fn(Meter) -> Meter + 'static) -> Self {
        self.meter_options = Some(Box::new(options));
        self
    }

    /// Default -60 dB, or 0.
    pub fn min(mut self, min: f32) -> Self {
        self.min = Some(min);
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    pub fn show_value(mut self, show_value: bool) -> Self {
        self.show_value = show_value;
        self
    }

    /// Default 0.5 dB, or 1.
    pub fn step(mut self, step: f32) -> Self {
        self.step = Some(step);
        self
    }

    /// The values marked between the ends. Default 0, -6, -12, -24 and -40 dB, or 0, 25, 50, 75
    /// and 100 for percent.
    pub fn ticks(mut self, ticks: impl IntoIterator<Item = f32>) -> Self {
        self.ticks = Some(ticks.into_iter().collect());
        self
    }

    pub fn unit(mut self, unit: FaderUnit) -> Self {
        self.unit = unit;
        self
    }

    pub fn value(mut self, value: f32) -> Self {
        self.value = Some(value);
        self
    }
}

fn tick_text(tick: f32, min: f32, is_percent: bool) -> String {
    if is_percent {
        format!("{tick}%")
    } else if tick <= min {
        "-inf".to_string()
    } else if tick > 0.0 {
        format!("+{tick}")
    } else {
        format!("{tick}")
    }
}

impl RenderOnce for Fader {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let is_vertical = self.orientation.is_vertical();
        let is_percent = self.unit == FaderUnit::Percent;
        let min = self.min.unwrap_or(if is_percent { 0.0 } else { -60.0 });
        let max = self.max.unwrap_or(if is_percent { 100.0 } else { 6.0 });
        let step = self
            .step
            .filter(|&step| step > 0.0)
            .unwrap_or(if is_percent { 1.0 } else { 0.5 });
        let initial = self.default_value.unwrap_or_else(|| clamp(0.0, min, max));
        let value = self.value.unwrap_or(initial);
        let length = self
            .length
            .unwrap_or(if is_vertical { 200.0 } else { 240.0 });
        let is_enabled = !self.disabled;
        let is_quiet = self.disabled || self.is_dimmed;
        let quiet = Fade::keyed(
            (self.id.clone(), "quiet"),
            usize::from(self.is_dimmed),
            window,
            cx,
        );
        let opacity = quiet.opacity(
            [if is_quiet {
                if self.disabled { 0.45 } else { 0.5 }
            } else {
                1.0
            }; 3],
        );
        let default_ticks: &[f32] = if is_percent {
            &PERCENT_TICKS
        } else {
            &DB_TICKS
        };
        let scale = stops(min, max, self.ticks.as_deref().unwrap_or(default_ticks));
        let fraction = to_frac(value, &scale);
        let readout: SharedString = match &self.format {
            Some(format) => format(value),
            None if is_percent => format!("{value}%").into(),
            None => db_text(value, min).into(),
        };
        let label = self.label.clone();
        let name = label.clone().unwrap_or_else(|| cx.text(Text::FaderVolume));
        let drag = memo::<Drag>((self.id.clone(), "drag"), window, cx);

        if !is_enabled {
            drag.borrow_mut().is_active = false;
        }

        let slot = bounds_slot((self.id.clone(), "bounds"), window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone()
            .tab_stop(is_enabled);
        let shows = shows_focus(&focus, is_enabled, window, cx);
        let on_change = self.on_value_change;
        let commit = move |next: f32, window: &mut Window, cx: &mut App| {
            let snapped = snap(next, min, max, step);

            if snapped != value
                && let Some(handler) = &on_change
            {
                handler(snapped, window, cx);
            }
        };
        let position = {
            let slot = slot.clone();

            move |touch: &Touch| -> f32 {
                let bounds = slot.get();

                if is_vertical {
                    1.0 - (f32::from(touch.position.y) - f32::from(bounds.origin.y))
                        / f32::from(bounds.size.height)
                } else {
                    (f32::from(touch.position.x) - f32::from(bounds.origin.x))
                        / f32::from(bounds.size.width)
                }
            }
        };

        let (idle, hover) = (colors.bg, colors.surface_hover);
        let (rail, rail_line, ink, focus_color) = (
            colors.surface_pressed,
            colors.line_strong,
            colors.ink,
            colors.focus,
        );
        let paint_slot = slot.clone();
        let glow = memo::<Glow>((self.id.clone(), "glow"), window, cx);
        let track_canvas = canvas(
            move |bounds, window, _| {
                paint_slot.set(bounds);
                window.insert_hitbox(bounds, HitboxBehavior::Normal)
            },
            move |bounds, hitbox, window, cx| {
                let cap =
                    glow.borrow_mut()
                        .colour(hitbox.is_hovered(window), idle, hover, window, cx);
                let mut pen = Pen::new(bounds, window, cx);
                let (x, y, width, height) = if is_vertical {
                    (
                        0.0,
                        length - fraction * length - CAP_ALONG / 2.0,
                        CAP_ACROSS,
                        CAP_ALONG,
                    )
                } else {
                    (
                        fraction * length - CAP_ALONG / 2.0,
                        0.0,
                        CAP_ALONG,
                        CAP_ACROSS,
                    )
                };

                if is_vertical {
                    pen.fill(10.0, 0.0, 4.0, length, rail);
                    pen.frame(10.0, 0.0, 4.0, length, 1.0, rail_line);
                } else {
                    pen.fill(0.0, 10.0, length, 4.0, rail);
                    pen.frame(0.0, 10.0, length, 4.0, 1.0, rail_line);
                }

                pen.fill(x, y, width, height, cap);
                pen.frame(x, y, width, height, 1.0, ink);

                if is_vertical {
                    pen.fill(x + 3.0, y + 5.0, width - 6.0, 2.0, ink);
                } else {
                    pen.fill(x + 5.0, y + 3.0, 2.0, height - 6.0, ink);
                }

                if shows {
                    pen.frame(
                        x - 3.0,
                        y - 3.0,
                        width + 6.0,
                        height + 6.0,
                        2.0,
                        focus_color,
                    );
                }
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let drag_state = drag.clone();
        let (pointer_commit, key_commit) = (commit.clone(), commit);
        let scale_for_pointer = scale.clone();
        let on_gesture: PointerHandler =
            Rc::new(move |gesture: Gesture, touch: Touch, window, cx| {
                if !is_enabled {
                    return;
                }

                let mut drag = drag_state.borrow_mut();
                let at = position(&touch);

                match gesture {
                    Gesture::Down => {
                        if touch.clicks == 2 {
                            drop(drag);
                            pointer_commit(initial, window, cx);
                            return;
                        }

                        let is_on_cap = (at - fraction).abs() * length <= CAP_ALONG / 2.0;

                        *drag = Drag {
                            at,
                            fraction: if is_on_cap { fraction } else { at },
                            is_active: true,
                        };

                        if !is_on_cap {
                            let target = from_frac(at, &scale_for_pointer);

                            drop(drag);
                            pointer_commit(target, window, cx);
                        }
                    }
                    Gesture::Move if drag.is_active => {
                        let scale = if touch.modifiers.shift { 0.1 } else { 1.0 };

                        drag.fraction = clamp(drag.fraction + (at - drag.at) * scale, 0.0, 1.0);
                        drag.at = at;

                        let target = from_frac(drag.fraction, &scale_for_pointer);

                        drop(drag);
                        pointer_commit(target, window, cx);
                    }
                    Gesture::Up => drag.is_active = false,
                    _ => {}
                }
            });
        let focus_on_press = focus.clone();
        let focus_for_keys = focus.clone();
        let (width, height) = if is_vertical {
            (CAP_ACROSS, length)
        } else {
            (length, CAP_ACROSS)
        };

        let track = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .aria_label(name)
            .aria_orientation(if is_vertical {
                accesskit::Orientation::Vertical
            } else {
                accesskit::Orientation::Horizontal
            })
            .aria_numeric_value(f64::from(value))
            .aria_min_numeric_value(f64::from(min))
            .aria_max_numeric_value(f64::from(max))
            .aria_numeric_value_step(f64::from(step))
            .aria_value(readout.clone())
            .relative()
            .flex_none()
            .w(px(width))
            .h(px(height))
            .cursor(if is_enabled {
                CursorStyle::PointingHand
            } else {
                CursorStyle::OperationNotAllowed
            })
            .when(opacity < 1.0, |track| track.opacity(opacity))
            .track_focus(&focus)
            .on_key_down(move |event, window, cx| {
                if !is_enabled || !focus_for_keys.is_focused(window) {
                    return;
                }

                if let Some(next) = key_value(event.keystroke.key.as_str(), value, min, max, step) {
                    cx.stop_propagation();
                    key_commit(next, window, cx);
                }
            })
            .child(track_canvas);
        let track = follow(
            track.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                if is_enabled {
                    window.focus(&focus_on_press, cx);
                }
            }),
            (self.id.clone(), "pointer").into(),
            on_gesture,
        )
        .a11y_disabled(!is_enabled);

        let tick_color = if is_quiet {
            colors.ink_subtle
        } else {
            colors.ink_muted
        };
        let zero_color = if is_quiet {
            colors.ink_subtle
        } else {
            colors.ink
        };
        let tick_line = colors.line_strong;
        let ticks: Vec<(f32, String, bool)> = scale
            .iter()
            .map(|&tick| {
                (
                    to_frac(tick, &scale),
                    tick_text(tick, min, is_percent),
                    !is_percent && tick == 0.0,
                )
            })
            .collect();
        let scale_canvas = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                let mut pen = Pen::new(bounds, window, cx);

                for (fraction, text, is_zero) in &ticks {
                    let color = if *is_zero { zero_color } else { tick_color };

                    if is_vertical {
                        let y = length - fraction * length;

                        pen.hline(26.0, 30.0, y, tick_line);
                        pen.text(
                            text,
                            23.0,
                            TICK_FACE.baseline(y - 6.0),
                            TICK_FACE,
                            color,
                            Anchor::End,
                        );
                    } else {
                        let x = fraction * length;

                        pen.vline(x, 0.0, 4.0, tick_line);
                        pen.text(
                            text,
                            x,
                            TICK_FACE.baseline(6.0),
                            TICK_FACE,
                            color,
                            Anchor::Middle,
                        );
                    }
                }
            },
        )
        .flex_none()
        .w(px(if is_vertical { 30.0 } else { length }))
        .h(px(if is_vertical { length } else { 18.0 }));

        let meter = self.meter.map(|level| {
            let meter = Meter::new((self.id.clone(), "meter"))
                .label(cx.text_with(
                    Text::FaderLevel,
                    &[(
                        "label",
                        &label.clone().unwrap_or_else(|| cx.text(Text::FaderLabel)),
                    )],
                ))
                .length(length)
                .orientation(self.orientation)
                .unit(MeterUnit::Db)
                .value(level);
            let meter = match &self.meter_options {
                Some(options) => options(meter),
                None => meter,
            };

            div()
                .flex_none()
                .when(opacity < 1.0, |wrap| wrap.opacity(opacity))
                .child(meter)
        });

        let is_compact = self.is_compact && !is_vertical;
        let body = div()
            .flex()
            .gap(if is_compact { px(4.0) } else { tokens::SPACE_2 });
        let body = if is_compact {
            body.flex_col().px(px(7.0)).children(meter).child(track)
        } else if is_vertical {
            body.items_start()
                .py(px(7.0))
                .child(scale_canvas)
                .child(track)
                .children(meter)
        } else {
            body.flex_col()
                .px(px(18.0))
                .children(meter)
                .child(track)
                .child(scale_canvas)
        };

        div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .when(is_vertical, |fader| fader.flex_col())
            .child(body)
            .when(self.show_value, |fader| {
                fader.child(
                    div()
                        .min_w(px(if is_compact { 60.0 } else { 64.0 }))
                        .when(is_compact, |value| value.text_right())
                        .when(!is_compact, |value| value.text_center())
                        .text_color(if is_quiet {
                            colors.ink_subtle
                        } else {
                            colors.ink_muted
                        })
                        .font_family(tokens::FONT_MONO)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .whitespace_nowrap()
                        .child(readout),
                )
            })
    }
}
