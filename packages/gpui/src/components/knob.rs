use super::draw::Pen;
use super::pointer::{Gesture, Touch, follow, memo, shows_focus};
use crate::core::audio::{clamp, key_value, snap};
use crate::shared::{Fade, focus_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, IntoElement, RenderOnce, Role, ScrollEvent, SharedString, Window,
    canvas, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(f32, &mut Window, &mut App)>;

/// A full turn of the indicator is 270 degrees, from 7 o'clock to 5 o'clock.
const SWEEP: f32 = 270.0;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum KnobSize {
    Sm,
    #[default]
    Md,
    Lg,
}

impl KnobSize {
    fn pixels(self) -> f32 {
        match self {
            Self::Sm => 40.0,
            Self::Md => 56.0,
            Self::Lg => 72.0,
        }
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum KnobLayout {
    /// The label and the value under the dial.
    #[default]
    Stack,
    /// The value to the right of the dial and the label above it, for dense table cells.
    Inline,
}

#[derive(Default)]
struct Drag {
    raw: f32,
    y: f32,
    is_active: bool,
}

/// A rotary control with a square body, an arc track and an indicator line.
///
/// Drag up or down to change it, 150px for the whole range, or 1500px while Shift is held. The
/// wheel works while the knob has focus, arrow keys move one step, Page Up and Page Down ten,
/// Home and End to the ends, and a double click resets it.
#[derive(IntoElement)]
pub struct Knob {
    id: ElementId,
    aria_label: Option<SharedString>,
    bipolar: bool,
    default_value: Option<f32>,
    disabled: bool,
    format: Option<Box<dyn Fn(f32) -> SharedString>>,
    label: Option<SharedString>,
    layout: KnobLayout,
    max: f32,
    min: f32,
    on_value_change: Option<ChangeHandler>,
    show_value: bool,
    size: KnobSize,
    step: f32,
    value: f32,
}

impl Knob {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            aria_label: None,
            bipolar: false,
            default_value: None,
            disabled: false,
            format: None,
            label: None,
            layout: KnobLayout::Stack,
            max: 100.0,
            min: 0.0,
            on_value_change: None,
            show_value: true,
            size: KnobSize::Md,
            step: 1.0,
            value: 0.0,
        }
    }

    /// The name that screen readers announce when there is no `label`.
    pub fn aria_label(mut self, aria_label: impl Into<SharedString>) -> Self {
        self.aria_label = Some(aria_label.into());
        self
    }

    /// The arc fills from the centre, for pan or balance. It needs `min` below 0 and `max`
    /// above 0, and the reset value is then 0.
    pub fn bipolar(mut self, bipolar: bool) -> Self {
        self.bipolar = bipolar;
        self
    }

    /// Sets where a double click resets the value. Default `min`, or 0 for a bipolar knob.
    pub fn default_value(mut self, default_value: f32) -> Self {
        self.default_value = Some(default_value);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn format(mut self, format: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.format = Some(Box::new(format));
        self
    }

    /// Also the name that screen readers announce, unless `aria_label` is set.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn layout(mut self, layout: KnobLayout) -> Self {
        self.layout = layout;
        self
    }

    pub fn max(mut self, max: f32) -> Self {
        self.max = max;
        self
    }

    pub fn min(mut self, min: f32) -> Self {
        self.min = min;
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn show_value(mut self, show_value: bool) -> Self {
        self.show_value = show_value;
        self
    }

    pub fn size(mut self, size: KnobSize) -> Self {
        self.size = size;
        self
    }

    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }

    pub fn value(mut self, value: f32) -> Self {
        self.value = value;
        self
    }
}

/// Returns a point of the dial in a 48 by 48 box, for a `fraction` of the sweep and a radius.
fn dial_point(fraction: f32, radius: f32) -> (f32, f32) {
    let angle = (-135.0 + SWEEP * fraction).to_radians();

    (24.0 + radius * angle.sin(), 24.0 - radius * angle.cos())
}

fn arc(first: f32, second: f32) -> Vec<(f32, f32)> {
    let (low, high) = (first.min(second), first.max(second));

    if high - low < 0.002 {
        return Vec::new();
    }

    let steps = (((high - low) * SWEEP / 3.0).ceil() as usize).max(1);

    (0..=steps)
        .map(|step| dial_point(low + (high - low) * step as f32 / steps as f32, 17.0))
        .collect()
}

impl RenderOnce for Knob {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let (min, max) = (self.min, self.max);
        let step = if self.step > 0.0 { self.step } else { 1.0 };
        let is_enabled = !self.disabled;
        let is_bipolar = self.bipolar && min < 0.0 && max > 0.0;
        let initial = self
            .default_value
            .unwrap_or(if is_bipolar { 0.0 } else { min });
        let value = self.value;
        let size = self.size.pixels();
        let drag = memo::<Drag>((self.id.clone(), "drag"), window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let focus = focus.tab_stop(is_enabled);
        let shows = shows_focus(&focus, is_enabled, window, cx);
        let shown: SharedString = match &self.format {
            Some(format) => format(value),
            None => format!("{value}").into(),
        };
        let on_change = self.on_value_change;
        let commit = {
            let on_change = on_change.clone();

            move |next: f32, window: &mut Window, cx: &mut App| {
                let snapped = snap(next, min, max, step);

                if snapped != value
                    && let Some(handler) = &on_change
                {
                    handler(snapped, window, cx);
                }
            }
        };

        if !is_enabled {
            drag.borrow_mut().is_active = false;
        }

        let is_dragging = drag.borrow().is_active;
        let fraction = (value - min) / (max - min);
        let fraction = if fraction.is_finite() { fraction } else { 0.0 };
        let centre = if is_bipolar { -min / (max - min) } else { 0.0 };
        let (idle, hover, pressed) = (colors.bg, colors.surface_hover, colors.surface_pressed);
        let (track, ink, mid) = (colors.line, colors.ink, colors.line_strong);
        let face = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                let scale = f32::from(bounds.size.width) / 48.0;
                let mut pen = Pen::new(bounds, window, cx);
                let scaled = |points: Vec<(f32, f32)>| -> Vec<(f32, f32)> {
                    points
                        .into_iter()
                        .map(|(x, y)| (x * scale, y * scale))
                        .collect()
                };

                pen.stroke(&scaled(arc(0.0, 1.0)), 3.0 * scale, track, None);

                if is_bipolar {
                    pen.stroke(
                        &scaled(vec![(24.0, 3.5), (24.0, 8.0)]),
                        1.5 * scale,
                        mid,
                        None,
                    );
                }

                pen.stroke(&scaled(arc(centre, fraction)), 3.0 * scale, ink, None);
                pen.stroke(
                    &scaled(vec![dial_point(fraction, 5.0), dial_point(fraction, 14.0)]),
                    2.5 * scale,
                    ink,
                    None,
                );
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let drag_state = drag.clone();
        let (down_commit, wheel_commit, key_commit) =
            (commit.clone(), commit.clone(), commit.clone());
        let on_gesture: super::pointer::PointerHandler =
            Rc::new(move |gesture: Gesture, touch: Touch, window, cx| {
                if !is_enabled {
                    return;
                }

                let mut drag = drag_state.borrow_mut();

                match gesture {
                    Gesture::Down => {
                        if touch.clicks == 2 {
                            drop(drag);
                            down_commit(initial, window, cx);
                            return;
                        }

                        *drag = Drag {
                            raw: value,
                            y: f32::from(touch.position.y),
                            is_active: true,
                        };
                        window.refresh();
                    }
                    Gesture::Move if drag.is_active => {
                        let y = f32::from(touch.position.y);
                        let divisor = if touch.modifiers.shift { 1500.0 } else { 150.0 };

                        drag.raw = clamp(drag.raw + (drag.y - y) * (max - min) / divisor, min, max);
                        drag.y = y;

                        let raw = drag.raw;

                        drop(drag);
                        down_commit(raw, window, cx);
                    }
                    Gesture::Up if drag.is_active => {
                        drag.is_active = false;
                        window.refresh();
                    }
                    _ => {}
                }
            });
        let focus_on_press = focus.clone();
        let focus_for_wheel = focus.clone();
        let focus_for_keys = focus.clone();

        let fade = Fade::keyed(
            (self.id.clone(), "fade"),
            usize::from(is_dragging),
            window,
            cx,
        );
        let dial = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .when_some(self.label.clone().or(self.aria_label), |dial, label| {
                dial.aria_label(label)
            })
            .aria_numeric_value(f64::from(value))
            .aria_min_numeric_value(f64::from(min))
            .aria_max_numeric_value(f64::from(max))
            .aria_numeric_value_step(f64::from(step))
            .aria_value(shown.clone())
            .relative()
            .flex_none()
            .size(px(size))
            .border_1()
            .border_color(colors.line_strong)
            .bg(fade.color(if is_dragging {
                [pressed; 3]
            } else if is_enabled {
                [idle, hover, hover]
            } else {
                [idle; 3]
            }))
            .when(is_enabled, |dial| {
                fade.track(dial).cursor(CursorStyle::ResizeUpDown)
            })
            .when(!is_enabled, |dial| {
                dial.cursor(CursorStyle::OperationNotAllowed)
            })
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
            .on_scroll(move |event: &ScrollEvent, window, cx| {
                let delta = f32::from(event.delta.pixel_delta(px(16.0)).y);

                if !is_enabled || !focus_for_wheel.is_focused(window) || delta == 0.0 {
                    return;
                }

                let is_at_edge = if delta > 0.0 {
                    value >= max
                } else {
                    value <= min
                };

                if is_at_edge {
                    return;
                }

                let direction = if delta > 0.0 { 1.0 } else { -1.0 };
                let multiplier = if event.modifiers.shift { 1.0 } else { 5.0 };

                cx.stop_propagation();
                wheel_commit(value + direction * step * multiplier, window, cx);
            })
            .child(face)
            .when(shows, |dial| dial.child(focus_ring(px(1.0), cx)))
            .when(!is_enabled, |dial| dial.opacity(0.45));

        let dial = follow(
            dial.on_mouse_down(gpui::MouseButton::Left, move |_, window, cx| {
                if is_enabled {
                    window.focus(&focus_on_press, cx);
                }
            }),
            (self.id.clone(), "pointer").into(),
            on_gesture,
        )
        .a11y_disabled(!is_enabled);

        let is_inline = self.layout == KnobLayout::Inline;
        let label = self.label;
        let (ink_color, muted) = if is_enabled {
            (colors.ink, colors.ink_muted)
        } else {
            (colors.ink_subtle, colors.ink_subtle)
        };
        let has_text = label.is_some() || self.show_value;
        let text = has_text.then(|| {
            div()
                .flex()
                .flex_col()
                .gap(px(2.0))
                .min_w_0()
                .max_w_full()
                .items_center()
                .when(is_inline, |text| text.items_start())
                .children(label.map(|label| {
                    div()
                        .text_color(ink_color)
                        .font_family(tokens::FONT_SANS)
                        .font_weight(gpui::FontWeight::MEDIUM)
                        .text_size(px(13.0))
                        .line_height(px(16.0))
                        .whitespace_nowrap()
                        .child(label)
                }))
                .children(self.show_value.then(|| {
                    div()
                        .text_color(muted)
                        .font_family(tokens::FONT_MONO)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .whitespace_nowrap()
                        .child(shown)
                }))
        });

        div()
            .flex()
            .flex_none()
            .items_center()
            .when(is_inline, |knob| knob.flex_row().gap(tokens::SPACE_2))
            .when(!is_inline, |knob| knob.flex_col().gap(px(6.0)))
            .child(dial)
            .children(text)
    }
}
