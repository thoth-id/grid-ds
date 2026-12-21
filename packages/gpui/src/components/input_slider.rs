use crate::shared::focus_ring;
use crate::styled::StyledExt;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, AppContext, CursorStyle, ElementId, Entity, Hsla, IntoElement, RenderOnce, SharedString,
    Subscription, Window, div, prelude::*, px, relative,
};
use gpui_base::slider::{SliderEvent, SliderState, SliderValue};
use gpui_base::{Slider, SliderIndicator, SliderThumb, SliderTrack};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(f32, &mut Window, &mut App)>;

/// Half of the thumb: the track the pointer maps to the value stops this far from each end.
const THUMB_RADIUS: f32 = 7.0;

/// Keeps the state of the primitive in step with what the app passes in, and reports the changes.
struct Model {
    state: Entity<SliderState>,
    on_value_change: Option<ChangeHandler>,
    _subscription: Subscription,
}

/// A square thumb on a filled track, for an approximate value. Use `InputNumber` for an exact one.
/// The arrow keys move it by a step, Page Up and Page Down by ten, Home and End to the ends.
#[derive(IntoElement)]
pub struct InputSlider {
    id: ElementId,
    disabled: bool,
    format: Option<Box<dyn Fn(f32) -> SharedString>>,
    label: Option<SharedString>,
    locked: bool,
    max: f32,
    min: f32,
    on_value_change: Option<ChangeHandler>,
    show_value: bool,
    step: f32,
    value: f32,
}

impl InputSlider {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            format: None,
            label: None,
            locked: false,
            max: 100.0,
            min: 0.0,
            on_value_change: None,
            show_value: true,
            step: 1.0,
            value: 0.0,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Changes how the value is shown and read out.
    pub fn format(mut self, format: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.format = Some(Box::new(format));
        self
    }

    /// Drawn above the track, on the left of the value. Also names the slider for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The value is fixed: the slider can be focused and is announced, but a click, a drag or a
    /// key does not change it.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// Default 100.
    pub fn max(mut self, max: f32) -> Self {
        self.max = max;
        self
    }

    /// Default 0.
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

    /// Shows the value above the track, on the right. Default true.
    pub fn show_value(mut self, show_value: bool) -> Self {
        self.show_value = show_value;
        self
    }

    /// Default 1.
    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }

    pub fn value(mut self, value: f32) -> Self {
        self.value = value;
        self
    }
}

impl RenderOnce for InputSlider {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let (min, max, step) = (self.min, self.max, self.step);
        let value = self.value.clamp(min, max);
        let model = window.use_keyed_state((self.id.clone(), "state"), cx, |window, cx| {
            let state = cx.new(|_| {
                SliderState::new()
                    .min(min)
                    .max(max)
                    .step(step)
                    .default_value(value)
            });
            let subscription =
                cx.subscribe_in(&state, window, |model: &mut Model, _, event, window, cx| {
                    if let (SliderEvent::Change(value), Some(handler)) =
                        (event, model.on_value_change.clone())
                    {
                        handler(value.end(), window, cx);
                    }
                });

            Model {
                state,
                on_value_change: None,
                _subscription: subscription,
            }
        });
        model.update(cx, |model, _| {
            model.on_value_change = self.on_value_change.clone().filter(|_| !self.locked);
        });

        let state = model.read(cx).state.clone();
        state.update(cx, |state, cx| {
            if state.min_value() != min {
                state.set_min(min, window, cx);
            }
            if state.max_value() != max {
                state.set_max(max, window, cx);
            }
            if state.step_value() != step {
                state.set_step(step, window, cx);
            }
            if state.value() != SliderValue::Single(value) {
                state.set_value(value, window, cx);
            }
        });

        let theme = cx.theme();
        let colors = &theme.colors;
        let shown: SharedString = match &self.format {
            Some(format) => format(value),
            None if value.fract() == 0.0 => format!("{value}").into(),
            None => format!("{value:.2}")
                .trim_end_matches('0')
                .to_string()
                .into(),
        };
        let fraction = if max > min {
            (value - min) / (max - min)
        } else {
            0.0
        };
        // Opacity would fade each part alone and show the fill through the thumb, so the
        // disabled colours are mixed with the background instead.
        let paint = |color: Hsla| {
            if self.disabled {
                colors.bg.blend(color.opacity(0.45))
            } else {
                color
            }
        };
        let shows_focus =
            !self.disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let has_head = self.label.is_some() || self.show_value;

        div()
            .flex()
            .flex_col()
            .gap(px(6.0))
            .w_full()
            .font_family(tokens::FONT_SANS)
            .when(has_head, |slider| {
                slider.child(
                    div()
                        .flex()
                        .items_baseline()
                        .justify_between()
                        .gap(tokens::SPACE_3)
                        .child(
                            div()
                                .text_color(colors.ink)
                                .text_style(tokens::TEXT_LABEL)
                                .children(self.label.clone()),
                        )
                        .when(self.show_value, |head| {
                            head.child(
                                div()
                                    .text_color(colors.ink_muted)
                                    .font_family(tokens::FONT_MONO)
                                    .text_size(px(13.0))
                                    .line_height(px(16.0))
                                    .child(shown.clone()),
                            )
                        }),
                )
            })
            .child(
                div()
                    .relative()
                    .mx(px(-8.0))
                    .my(px(-4.0))
                    .px(px(8.0))
                    .py(px(4.0))
                    .child(
                        Slider::new(&state)
                            .disabled(self.disabled)
                            .when(!self.disabled, |slider| {
                                slider.track_focus(&focus.clone().tab_stop(true))
                            })
                            .when_some(self.label, |slider, label| {
                                slider.accessibility_label(label)
                            })
                            .relative()
                            .w_full()
                            .h(px(20.0))
                            .when(self.disabled, |slider| {
                                slider.cursor(CursorStyle::OperationNotAllowed)
                            })
                            .when(!self.disabled && !self.locked, |slider| {
                                slider.cursor_pointer()
                            })
                            .when(self.locked, |slider| slider.cursor_default())
                            .child(
                                SliderTrack::new(&state)
                                    .disabled(self.disabled)
                                    .relative()
                                    .size_full()
                                    .child(
                                        div()
                                            .absolute()
                                            .top(px(8.0))
                                            .left_0()
                                            .right_0()
                                            .h(px(4.0))
                                            .bg(paint(colors.surface_pressed))
                                            .child(div().h_full().w(relative(fraction)).bg(paint(
                                                if self.locked {
                                                    colors.ink_muted
                                                } else {
                                                    colors.primary
                                                },
                                            ))),
                                    )
                                    .child(
                                        SliderIndicator::new(&state)
                                            .absolute()
                                            .top_0()
                                            .bottom_0()
                                            .left(px(THUMB_RADIUS))
                                            .right(px(THUMB_RADIUS))
                                            .child(
                                                SliderThumb::new(&state)
                                                    .disabled(self.disabled)
                                                    .absolute()
                                                    .top(px(3.0))
                                                    .left(relative(fraction))
                                                    .ml(px(-THUMB_RADIUS))
                                                    .size(px(14.0))
                                                    .border_2()
                                                    .border_color(paint(if self.locked {
                                                        colors.ink_muted
                                                    } else {
                                                        colors.primary
                                                    }))
                                                    .bg(colors.bg),
                                            ),
                                    ),
                            ),
                    )
                    .when(shows_focus, |row| row.child(focus_ring(px(0.0), cx))),
            )
    }
}
