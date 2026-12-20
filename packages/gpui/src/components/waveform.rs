use super::draw::{Anchor, Face, Pen};
use super::pointer::{Gesture, PointerHandler, Touch, bounds_slot, follow, shows_focus};
use crate::core::audio::{clamp, time_text};
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ContentMask, CursorStyle, ElementId, FocusHandle, IntoElement, MouseButton, RenderOnce,
    Role, SharedString, Subscription, Window, canvas, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::cell::RefCell;
use std::rc::Rc;

type ValueHandler = Rc<dyn Fn(f32, &mut Window, &mut App)>;
type SelectionHandler = Rc<dyn Fn(Option<WaveformSelection>, &mut Window, &mut App)>;

const MARK_FACE: Face = Face::new(tokens::FONT_MONO, 11.0, 14.0);

/// The ruler is 21px with a 1px line under it.
const RULER: f32 = 22.0;

/// The most marks the ruler draws, for a duration far longer than the widest step.
const MAX_MARKS: f32 = 500.0;
const RULER_STEPS: [f32; 12] = [
    1.0, 2.0, 5.0, 10.0, 15.0, 30.0, 60.0, 120.0, 300.0, 600.0, 1800.0, 3600.0,
];

/// A region of the track, in seconds.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct WaveformSelection {
    pub start: f32,
    pub end: f32,
}

impl WaveformSelection {
    fn between(first: f32, second: f32) -> Self {
        Self {
            start: first.min(second),
            end: first.max(second),
        }
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum WaveformFormat {
    /// One value from 0 to 1 for each point.
    #[default]
    Abs,
    /// A minimum and a maximum, from -1 to 1, for each point.
    Pairs,
}

#[derive(Default)]
struct Drag {
    anchor: Option<f32>,
    has_moved: bool,
    is_active: bool,
    is_selecting: bool,
    start: f32,
    x: f32,
}

/// What lives as long as the waveform is drawn: its focus, its drag, and the listener that
/// forgets the anchor of a keyboard selection when the focus leaves.
struct Model {
    focus: FocusHandle,
    drag: Rc<RefCell<Drag>>,
    _blur: Subscription,
}

/// Audio peaks with a time ruler, a playhead and an optional selected region.
///
/// Click or drag anywhere to seek. With `selectable`, dragging in the waveform selects a region
/// and dragging in the ruler scrubs, and a click without movement seeks and clears the
/// selection. Left and Right seek by `step`, Page Up and Page Down by ten steps, Home and End to
/// the ends, Shift with these keys extends the selection and Escape clears it.
#[derive(IntoElement)]
pub struct Waveform {
    id: ElementId,
    disabled: bool,
    duration: f32,
    format: WaveformFormat,
    height: f32,
    label: Option<SharedString>,
    on_selection_change: Option<SelectionHandler>,
    on_value_change: Option<ValueHandler>,
    peaks: Vec<f32>,
    selectable: bool,
    selection: Option<WaveformSelection>,
    show_time: bool,
    step: f32,
    value: f32,
}

impl Waveform {
    /// `duration` is in seconds.
    pub fn new(id: impl Into<ElementId>, duration: f32) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            duration: if duration.is_finite() {
                duration.max(0.001)
            } else {
                0.001
            },
            format: WaveformFormat::Abs,
            height: 96.0,
            label: None,
            on_selection_change: None,
            on_value_change: None,
            peaks: Vec::new(),
            selectable: false,
            selection: None,
            show_time: true,
            step: 1.0,
            value: 0.0,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn format(mut self, format: WaveformFormat) -> Self {
        self.format = format;
        self
    }

    /// Sets the height of the plot in px. Default 96.
    pub fn height(mut self, height: f32) -> Self {
        self.height = height;
        self
    }

    /// Names the track for screen readers. Default "Playhead".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_selection_change(
        mut self,
        handler: impl Fn(Option<WaveformSelection>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_selection_change = Some(Rc::new(handler));
        self
    }

    /// Gets the new playhead, in seconds.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Precomputed peaks. Downsample the samples first.
    pub fn peaks(mut self, peaks: impl IntoIterator<Item = f32>) -> Self {
        self.peaks = peaks.into_iter().collect();
        self
    }

    pub fn selectable(mut self, selectable: bool) -> Self {
        self.selectable = selectable;
        self
    }

    pub fn selection(mut self, selection: Option<WaveformSelection>) -> Self {
        self.selection = selection;
        self
    }

    /// Shows the time, and the selection, under the track. Default true.
    pub fn show_time(mut self, show_time: bool) -> Self {
        self.show_time = show_time;
        self
    }

    /// Sets how far an arrow key seeks, in seconds. Default 1.
    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }

    /// Sets the playhead, in seconds.
    pub fn value(mut self, value: f32) -> Self {
        self.value = if value.is_nan() { 0.0 } else { value };
        self
    }
}

/// The top and the bottom of the line that a column of `columns` draws, in the plot, as the
/// highest and lowest of the peaks it covers.
fn column_span(
    peaks: &[f32],
    is_pairs: bool,
    column: usize,
    columns: usize,
    middle: f32,
) -> (f32, f32) {
    let count = if is_pairs {
        peaks.len() / 2
    } else {
        peaks.len()
    };
    let first = column * count / columns;
    let last = ((column + 1) * count / columns).max(first + 1);
    let (mut low, mut high) = (0.0f32, 0.0f32);

    for index in first..last.min(count) {
        let (minimum, maximum) = if is_pairs {
            (peaks[index * 2], peaks[index * 2 + 1])
        } else {
            (-peaks[index].abs(), peaks[index].abs())
        };

        low = low.min(minimum);
        high = high.max(maximum);
    }

    let top = middle - clamp(high, 0.0, 1.0) * (middle - 1.0);
    let bottom = middle - clamp(low, -1.0, 0.0) * (middle - 1.0);

    if bottom - top < 1.0 {
        (middle - 0.5, middle + 0.5)
    } else {
        (top, bottom)
    }
}

fn key_time(key: &str, time: f32, step: f32, duration: f32) -> Option<f32> {
    match key {
        "right" => Some(time + step),
        "left" => Some(time - step),
        "pageup" => Some(time + 10.0 * step),
        "pagedown" => Some(time - 10.0 * step),
        "home" => Some(0.0),
        "end" => Some(duration),
        _ => None,
    }
}

/// The end of the selection that a Shift selection keeps fixed: the one the playhead is not on.
fn anchor_of(selection: Option<WaveformSelection>, time: f32) -> f32 {
    match selection {
        Some(selection) if (selection.start - time).abs() < 1e-6 => selection.end,
        Some(selection) if (selection.end - time).abs() < 1e-6 => selection.start,
        _ => time,
    }
}

impl RenderOnce for Waveform {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let duration = self.duration;
        let is_enabled = !self.disabled;
        let time = clamp(self.value, 0.0, duration);
        let selection = self.selection;
        let model = window.use_keyed_state((self.id.clone(), "model"), cx, |window, cx| {
            let focus = cx.focus_handle();
            let drag = Rc::new(RefCell::new(Drag::default()));
            let forget = drag.clone();
            let blur = window.on_focus_out(&focus, cx, move |_, _, _| {
                forget.borrow_mut().anchor = None;
            });

            Model {
                focus,
                drag,
                _blur: blur,
            }
        });
        let (focus, drag) = {
            let model = model.read(cx);

            (model.focus.clone().tab_stop(is_enabled), model.drag.clone())
        };

        if !is_enabled {
            drag.borrow_mut().is_active = false;
        }

        let slot = bounds_slot((self.id.clone(), "bounds"), window, cx);
        let shows = shows_focus(&focus, is_enabled, window, cx);
        let (on_value, on_selection) = (self.on_value_change, self.on_selection_change);
        let (selectable, step, height) = (self.selectable, self.step, self.height);

        let seek = {
            let on_value = on_value.clone();

            move |next: f32, window: &mut Window, cx: &mut App| {
                let target = clamp(next, 0.0, duration);

                if target != time
                    && let Some(handler) = &on_value
                {
                    handler(target, window, cx);
                }
            }
        };
        let select = {
            let on_selection = on_selection.clone();

            move |next: Option<WaveformSelection>, window: &mut Window, cx: &mut App| {
                if let Some(handler) = &on_selection {
                    handler(next, window, cx);
                }
            }
        };
        let time_at = {
            let slot = slot.clone();

            move |x: f32| -> f32 {
                let bounds = slot.get();

                clamp(
                    (x - f32::from(bounds.origin.x)) / f32::from(bounds.size.width),
                    0.0,
                    1.0,
                ) * duration
            }
        };

        let (pointer_seek, pointer_select) = (seek.clone(), select.clone());
        let pointer_slot = slot.clone();
        let pointer_drag = drag.clone();
        let on_gesture: PointerHandler =
            Rc::new(move |gesture: Gesture, touch: Touch, window, cx| {
                if !is_enabled {
                    return;
                }

                let x = f32::from(touch.position.x);
                let position = time_at(x);
                let mut drag = pointer_drag.borrow_mut();

                match gesture {
                    Gesture::Down => {
                        let top = f32::from(pointer_slot.get().origin.y);
                        let is_in_ruler = f32::from(touch.position.y) - top < RULER;

                        *drag = Drag {
                            anchor: None,
                            has_moved: false,
                            is_active: true,
                            is_selecting: selectable && !is_in_ruler,
                            start: position,
                            x,
                        };
                        drop(drag);
                        pointer_seek(position, window, cx);
                    }
                    Gesture::Move if drag.is_active => {
                        if !drag.is_selecting {
                            drop(drag);
                            pointer_seek(position, window, cx);
                        } else if drag.has_moved || (x - drag.x).abs() >= 4.0 {
                            drag.has_moved = true;

                            let start = drag.start;

                            drop(drag);
                            pointer_select(
                                Some(WaveformSelection::between(start, position)),
                                window,
                                cx,
                            );
                        }
                    }
                    Gesture::Up if drag.is_active => {
                        let is_click = drag.is_selecting && !drag.has_moved;

                        drag.is_active = false;
                        drop(drag);

                        if is_click && selection.is_some() {
                            pointer_select(None, window, cx);
                        }
                    }
                    _ => {}
                }
            });

        let key_drag = drag;
        let (key_seek, key_select) = (seek, select);
        let focus_for_keys = focus.clone();
        let focus_on_press = focus.clone();
        let (idle, rule, rule_strong, ink, muted, pressed) = (
            colors.bg,
            colors.line,
            colors.line_strong,
            colors.ink,
            colors.ink_muted,
            colors.surface_pressed,
        );
        let peaks = self.peaks;
        let is_pairs = self.format == WaveformFormat::Pairs;
        let marks = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                slot.set(bounds);
                window.with_content_mask(Some(ContentMask { bounds }), |window| {
                    let mut pen = Pen::new(bounds, window, cx);
                    let width = pen.width();
                    let middle = height / 2.0;
                    let per_second = width / duration;
                    let span = RULER_STEPS
                        .iter()
                        .copied()
                        .find(|seconds| seconds * per_second >= 72.0)
                        .unwrap_or(3600.0);
                    let columns = ((width / 3.0).floor() as usize).max(1);
                    let head = time * per_second;

                    pen.fill(0.0, 0.0, width, RULER + height, idle);
                    pen.hline(0.0, width, RULER - 0.5, rule);

                    let mut mark = 0.0;

                    while mark <= duration + 1e-6 && mark < span * MAX_MARKS {
                        let x = (mark * per_second).round();

                        pen.fill(x, RULER - 7.0, 1.0, 6.0, rule_strong);
                        pen.text(
                            &time_text(mark, false, Some(duration)),
                            x + 4.0,
                            MARK_FACE.baseline(3.0),
                            MARK_FACE,
                            muted,
                            Anchor::Start,
                        );
                        mark += span;
                    }

                    if let Some(selection) = selection {
                        let (start, end) =
                            (selection.start * per_second, selection.end * per_second);

                        pen.fill(start, RULER - 2.0, end - start, 2.0, ink);
                        pen.fill(start, RULER, end - start, height, pressed);
                        pen.fill(start, RULER, 1.0, height, muted);
                        pen.fill(end - 1.0, RULER, 1.0, height, muted);
                    }

                    pen.hline(0.0, width, RULER + middle, rule);

                    for column in 0..columns {
                        if peaks.is_empty() {
                            break;
                        }

                        let (top, bottom) = column_span(&peaks, is_pairs, column, columns, middle);
                        let left = column as f32 * 3.0 + 1.0;
                        let played = (head - left).clamp(0.0, 1.0);

                        pen.fill(left, RULER + top, 1.0, bottom - top, rule_strong);
                        pen.fill(left, RULER + top, played, bottom - top, ink);
                    }

                    pen.fill(head - 0.5, RULER, 1.0, height, ink);
                    pen.fill(head - 4.0, RULER, 9.0, 9.0, ink);
                });
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let model_id = self.id.clone();
        let label = self.label.unwrap_or_else(|| cx.text(Text::WaveformLabel));
        let at = |seconds: f32| time_text(seconds, false, Some(duration));
        let value_text: SharedString = match selection {
            Some(selection) => cx.text_with(
                Text::WaveformValueSelection,
                &[
                    ("time", &at(time)),
                    ("total", &at(duration)),
                    ("start", &at(selection.start)),
                    ("end", &at(selection.end)),
                ],
            ),
            None => cx.text_with(
                Text::WaveformValue,
                &[("time", &at(time)), ("total", &at(duration))],
            ),
        };

        let track = div()
            .id(model_id.clone())
            .role(Role::Slider)
            .aria_label(label)
            .aria_numeric_value(f64::from((time * 100.0).round() / 100.0))
            .aria_min_numeric_value(0.0)
            .aria_max_numeric_value(f64::from(duration))
            .aria_value(value_text)
            .relative()
            .w_full()
            .h(px(RULER + height + 2.0))
            .border_1()
            .border_color(colors.line)
            .cursor(if is_enabled {
                CursorStyle::PointingHand
            } else {
                CursorStyle::OperationNotAllowed
            })
            .track_focus(&focus)
            .on_key_down(move |event, window, cx| {
                if !is_enabled || !focus_for_keys.is_focused(window) {
                    return;
                }

                let key = event.keystroke.key.as_str();

                if key == "escape" {
                    if selection.is_some() {
                        cx.stop_propagation();
                        key_select(None, window, cx);
                    }

                    return;
                }

                let Some(next) = key_time(key, time, step, duration) else {
                    return;
                };
                let target = clamp(next, 0.0, duration);

                cx.stop_propagation();

                if selectable && event.keystroke.modifiers.shift {
                    let mut drag = key_drag.borrow_mut();
                    let anchor = *drag
                        .anchor
                        .get_or_insert_with(|| anchor_of(selection, time));

                    drop(drag);
                    key_select(Some(WaveformSelection::between(anchor, target)), window, cx);
                } else {
                    key_drag.borrow_mut().anchor = None;

                    if selection.is_some() {
                        key_select(None, window, cx);
                    }
                }

                key_seek(target, window, cx);
            })
            .child(marks)
            .when(shows, |track| track.child(focus_ring(px(1.0), cx)));
        let track = follow(
            track.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                if is_enabled {
                    window.focus(&focus_on_press, cx);
                }
            }),
            (model_id, "pointer").into(),
            on_gesture,
        )
        .a11y_disabled(!is_enabled);

        let footer = self.show_time.then(|| {
            let range = selection.map(|selection| {
                let at = |seconds: f32| time_text(seconds, true, Some(duration));

                cx.text_with(
                    Text::WaveformRange,
                    &[("start", &at(selection.start)), ("end", &at(selection.end))],
                )
            });

            div()
                .flex()
                .justify_between()
                .gap(tokens::SPACE_3)
                .mt(px(6.0))
                .text_color(muted)
                .font_family(tokens::FONT_MONO)
                .text_size(px(12.0))
                .line_height(px(16.0))
                .child(time_text(time, true, Some(duration)))
                .children(range)
        });

        div()
            .w_full()
            .when(!is_enabled, |wave| wave.opacity(0.45))
            .child(track)
            .children(footer)
    }
}
