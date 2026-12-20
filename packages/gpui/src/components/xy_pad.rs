use super::draw::Pen;
use super::pan::PanNames;
use super::pointer::{Gesture, PointerHandler, Touch, bounds_slot, follow, memo, shows_focus};
use crate::core::audio::{clamp, snap};
use crate::shared::Glow;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, HitboxBehavior, IntoElement, MouseButton, RenderOnce, Role,
    SharedString, Window, canvas, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(XyValue, &mut Window, &mut App)>;
type Format = Box<dyn Fn(f32) -> SharedString>;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct XyValue {
    pub x: f32,
    pub y: f32,
}

/// A square 2D control with crosshair lines and a square handle, for pan on x and a send or
/// depth on y. Use [`Knob`](super::knob::Knob) or a fader for a single value.
///
/// Drag to move it. Arrow keys move one step and Shift moves `big_step`. A double click or Home
/// resets it to `default_value`, which is the centre of the bottom edge.
#[derive(IntoElement)]
pub struct XyPad {
    id: ElementId,
    big_step: Option<f32>,
    default_value: Option<XyValue>,
    disabled: bool,
    format_x: Option<Format>,
    format_y: Option<Format>,
    label: Option<SharedString>,
    on_value_change: Option<ChangeHandler>,
    show_value: bool,
    size: f32,
    step: f32,
    value: Option<XyValue>,
    x_label: Option<SharedString>,
    x_max: f32,
    x_min: f32,
    y_label: Option<SharedString>,
    y_max: f32,
    y_min: f32,
}

impl XyPad {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            big_step: None,
            default_value: None,
            disabled: false,
            format_x: None,
            format_y: None,
            label: None,
            on_value_change: None,
            show_value: true,
            size: 200.0,
            step: 1.0,
            value: None,
            x_label: None,
            x_max: 100.0,
            x_min: -100.0,
            y_label: None,
            y_max: 100.0,
            y_min: 0.0,
        }
    }

    /// Sets how far an arrow key moves with Shift. Default 10 times `step`.
    pub fn big_step(mut self, big_step: f32) -> Self {
        self.big_step = Some(big_step);
        self
    }

    /// Sets where a double click resets the value. Default the centre of the bottom edge.
    pub fn default_value(mut self, default_value: XyValue) -> Self {
        self.default_value = Some(default_value);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Sets the readout of x. Default `L30`, `C` and `R25` for a range of -100 to 100, else the
    /// number.
    pub fn format_x(mut self, format: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.format_x = Some(Box::new(format));
        self
    }

    /// Sets the readout of y. Default a percentage.
    pub fn format_y(mut self, format: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.format_y = Some(Box::new(format));
        self
    }

    /// Names the control for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(XyValue, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn show_value(mut self, show_value: bool) -> Self {
        self.show_value = show_value;
        self
    }

    /// Sets the side of the pad in px. Default 200.
    pub fn size(mut self, size: f32) -> Self {
        self.size = size;
        self
    }

    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }

    pub fn value(mut self, value: XyValue) -> Self {
        self.value = Some(value);
        self
    }

    /// Default "Pan".
    pub fn x_label(mut self, label: impl Into<SharedString>) -> Self {
        self.x_label = Some(label.into());
        self
    }

    pub fn x_max(mut self, x_max: f32) -> Self {
        self.x_max = x_max;
        self
    }

    pub fn x_min(mut self, x_min: f32) -> Self {
        self.x_min = x_min;
        self
    }

    /// Default "Send".
    pub fn y_label(mut self, label: impl Into<SharedString>) -> Self {
        self.y_label = Some(label.into());
        self
    }

    pub fn y_max(mut self, y_max: f32) -> Self {
        self.y_max = y_max;
        self
    }

    pub fn y_min(mut self, y_min: f32) -> Self {
        self.y_min = y_min;
        self
    }
}

impl RenderOnce for XyPad {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let (x_min, x_max, y_min, y_max) = (self.x_min, self.x_max, self.y_min, self.y_max);
        let step = if self.step > 0.0 { self.step } else { 1.0 };
        let big_step = self.big_step.unwrap_or(step * 10.0);
        let is_enabled = !self.disabled;
        let initial = self.default_value.unwrap_or(XyValue {
            x: clamp(0.0, x_min, x_max),
            y: y_min,
        });
        let value = self.value.unwrap_or(initial);
        let name_x = self.x_label.unwrap_or_else(|| cx.text(Text::XyPan));
        let name_y = self.y_label.unwrap_or_else(|| cx.text(Text::XySend));
        let is_pan_range = x_min == -100.0 && x_max == 100.0;
        let names = PanNames::new(cx);
        let text_x = match &self.format_x {
            Some(format) => format(value.x),
            None if is_pan_range => names.text(value.x),
            None => format!("{}", value.x).into(),
        };
        let text_y = match &self.format_y {
            Some(format) => format(value.y),
            None => format!("{}%", value.y).into(),
        };
        let label = self.label.unwrap_or_else(|| {
            cx.text_with(
                Text::XyLabel,
                &[("x", &name_x), ("y", &name_y.to_lowercase())],
            )
        });
        let slot = bounds_slot((self.id.clone(), "bounds"), window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone()
            .tab_stop(is_enabled);
        let shows = shows_focus(&focus, is_enabled, window, cx);
        let on_change = self.on_value_change;
        let commit = move |x: f32, y: f32, window: &mut Window, cx: &mut App| {
            let next = XyValue {
                x: snap(x, x_min, x_max, step),
                y: snap(y, y_min, y_max, step),
            };

            if next != value
                && let Some(handler) = &on_change
            {
                handler(next, window, cx);
            }
        };

        let (frac_x, frac_y) = (
            (value.x - x_min) / (x_max - x_min),
            (value.y - y_min) / (y_max - y_min),
        );
        let (idle, hover, ink, focus_color) =
            (colors.bg, colors.surface_hover, colors.ink, colors.focus);
        let (line, line_strong) = (colors.line, colors.line_strong);
        let paint_slot = slot.clone();
        let glow = memo::<Glow>((self.id.clone(), "glow"), window, cx);
        let face = canvas(
            move |bounds, window, _| {
                paint_slot.set(bounds);
                window.insert_hitbox(bounds, HitboxBehavior::Normal)
            },
            move |bounds, hitbox, window, cx| {
                let cap =
                    glow.borrow_mut()
                        .colour(hitbox.is_hovered(window), idle, hover, window, cx);
                let scale = window.scale_factor();
                let snap = |at: f32| (at * scale).round() / scale;
                let mut pen = Pen::new(bounds, window, cx);
                let (width, height) = (pen.width(), pen.height());
                let (x, y) = (frac_x * width, (1.0 - frac_y) * height);

                pen.fill(snap(width / 2.0), 0.0, 1.0, height, line);
                pen.fill(0.0, snap(height / 2.0), width, 1.0, line);
                pen.fill(0.0, snap(y), width, 1.0, line_strong);
                pen.fill(snap(x), 0.0, 1.0, height, line_strong);
                pen.fill(x - 6.0, y - 6.0, 12.0, 12.0, cap);
                pen.frame(x - 6.0, y - 6.0, 12.0, 12.0, 1.0, ink);
                pen.fill(x - 2.0, y - 2.0, 4.0, 4.0, ink);

                if shows {
                    pen.frame(-3.0, -3.0, width + 6.0, height + 6.0, 2.0, focus_color);
                }
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let drag = memo::<bool>((self.id.clone(), "drag"), window, cx);

        if !is_enabled {
            *drag.borrow_mut() = false;
        }

        let pointer_slot = slot.clone();
        let (pointer_commit, key_commit) = (commit.clone(), commit);
        let pointer_drag = drag;
        let on_gesture: PointerHandler =
            Rc::new(move |gesture: Gesture, touch: Touch, window, cx| {
                if !is_enabled {
                    return;
                }

                let move_to = |window: &mut Window, cx: &mut App| {
                    let bounds = pointer_slot.get();
                    let along = |position: f32, origin: f32, extent: f32| {
                        clamp((position - origin) / extent, 0.0, 1.0)
                    };
                    let fraction_x = along(
                        f32::from(touch.position.x),
                        f32::from(bounds.origin.x),
                        f32::from(bounds.size.width),
                    );
                    let fraction_y = 1.0
                        - along(
                            f32::from(touch.position.y),
                            f32::from(bounds.origin.y),
                            f32::from(bounds.size.height),
                        );

                    pointer_commit(
                        x_min + fraction_x * (x_max - x_min),
                        y_min + fraction_y * (y_max - y_min),
                        window,
                        cx,
                    );
                };

                match gesture {
                    Gesture::Down if touch.clicks == 2 => {
                        pointer_commit(initial.x, initial.y, window, cx)
                    }
                    Gesture::Down => {
                        *pointer_drag.borrow_mut() = true;
                        move_to(window, cx);
                    }
                    Gesture::Move if *pointer_drag.borrow() => move_to(window, cx),
                    Gesture::Up => *pointer_drag.borrow_mut() = false,
                    _ => {}
                }
            });
        let focus_on_press = focus.clone();
        let focus_for_keys = focus.clone();

        let pad = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .aria_label(label)
            .aria_numeric_value(f64::from(value.x))
            .aria_min_numeric_value(f64::from(x_min))
            .aria_max_numeric_value(f64::from(x_max))
            .aria_value(format!("{name_x} {text_x}, {name_y} {text_y}"))
            .relative()
            .flex_none()
            .size(px(self.size))
            .border_1()
            .border_color(colors.line_strong)
            .bg(colors.bg)
            .cursor(if is_enabled {
                CursorStyle::Crosshair
            } else {
                CursorStyle::OperationNotAllowed
            })
            .when(!is_enabled, |pad| pad.opacity(0.45))
            .track_focus(&focus)
            .on_key_down(move |event, window, cx| {
                if !is_enabled || !focus_for_keys.is_focused(window) {
                    return;
                }

                let key = event.keystroke.key.as_str();
                let amount = if event.keystroke.modifiers.shift {
                    big_step
                } else {
                    step
                };
                let (dx, dy) = match key {
                    "home" => {
                        cx.stop_propagation();
                        key_commit(initial.x, initial.y, window, cx);
                        return;
                    }
                    "down" => (0.0, -amount),
                    "left" => (-amount, 0.0),
                    "right" => (amount, 0.0),
                    "up" => (0.0, amount),
                    _ => return,
                };

                cx.stop_propagation();
                key_commit(
                    clamp(value.x + dx, x_min, x_max),
                    clamp(value.y + dy, y_min, y_max),
                    window,
                    cx,
                );
            })
            .child(face);
        let pad = follow(
            pad.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                if is_enabled {
                    window.focus(&focus_on_press, cx);
                }
            }),
            (self.id.clone(), "pointer").into(),
            on_gesture,
        )
        .a11y_disabled(!is_enabled);

        let (muted, ink_color) = if is_enabled {
            (colors.ink_muted, colors.ink)
        } else {
            (colors.ink_subtle, colors.ink_subtle)
        };
        let output = |name: SharedString, text: SharedString| {
            div()
                .flex()
                .gap(px(6.0))
                .child(
                    div()
                        .text_color(muted)
                        .font_family(tokens::FONT_SANS)
                        .child(name),
                )
                .child(text)
        };

        div()
            .flex()
            .flex_col()
            .flex_none()
            .w(px(self.size))
            .gap(tokens::SPACE_2)
            .child(pad)
            .when(self.show_value, |xy| {
                xy.child(
                    div()
                        .flex()
                        .justify_between()
                        .gap(tokens::SPACE_3)
                        .text_color(ink_color)
                        .font_family(tokens::FONT_MONO)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .child(output(name_x, text_x))
                        .child(output(name_y, text_y)),
                )
            })
    }
}
