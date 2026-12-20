use super::input::{Options, input_affixes, input_options};
use super::open::{OpenProps, open_api};
use super::picker::{
    Face, Handler, ListScroll, OPEN_KEYS, Panel, PickHandler, Picker, anchorage, list_scroll,
    panel_box,
};
use crate::core::dates::Time;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{Fade, tabular};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, Entity, FontWeight, InteractiveElement, IntoElement, ParentElement,
    Pixels, RenderOnce, Role, SharedString, StatefulInteractiveElement, Styled, Window,
    accesskit::Toggled, div, prelude::*, px, uniform_list,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Option<Time>, &mut Window, &mut App)>;

/// Rows a column shows before it scrolls.
const VISIBLE_ROWS: f32 = 6.0;

/// Returns the sizes of a column for a density: width, header height and row height.
fn sizes(density: Density) -> (Pixels, Pixels, Pixels) {
    match density {
        Density::Comfortable => (px(80.0), px(32.0), px(44.0)),
        Density::Default | Density::Compact => (px(64.0), px(28.0), px(32.0)),
    }
}

/// Which column has the keyboard, and the row it is on in each.
struct Nav {
    column: usize,
    rows: [usize; 2],
}

/// The hours and minutes a field offers, and which of them are inside `min` and `max`.
#[derive(Clone)]
struct Clock {
    hours: Vec<u8>,
    minutes: Vec<u8>,
    min: Option<u32>,
    max: Option<u32>,
}

impl Clock {
    fn new(step: u8, min: Option<Time>, max: Option<Time>) -> Self {
        Self {
            hours: (0..24).collect(),
            minutes: (0..60).step_by(usize::from(step.max(1))).collect(),
            min: min.map(Time::minutes),
            max: max.map(Time::minutes),
        }
    }

    fn allows(&self, hour: u8, minute: u8) -> bool {
        let total = u32::from(hour) * 60 + u32::from(minute);

        self.min.is_none_or(|min| total >= min) && self.max.is_none_or(|max| total <= max)
    }

    fn first_minute(&self, hour: u8) -> Option<u8> {
        self.minutes
            .iter()
            .copied()
            .find(|&minute| self.allows(hour, minute))
    }

    fn is_hour_off(&self, hour: u8) -> bool {
        self.first_minute(hour).is_none()
    }

    fn is_minute_off(&self, hour: Option<u8>, minute: u8) -> bool {
        match hour {
            Some(hour) => !self.allows(hour, minute),
            None => self.hours.iter().all(|&hour| !self.allows(hour, minute)),
        }
    }
}

/// A 24-hour time field that opens two scrolling columns, hours and minutes. Picking an hour
/// keeps it open and picking minutes closes it. Down opens; Up and Down move in a column, Tab
/// moves to the other column, Enter or Space picks and Esc closes.
#[derive(IntoElement)]
pub struct InputTime {
    id: ElementId,
    max: Option<Time>,
    min: Option<Time>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    step: u8,
    value: Option<Time>,
}

impl InputTime {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            max: None,
            min: None,
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            step: 15,
            value: None,
        }
    }

    /// Times after it are off in both columns.
    pub fn max(mut self, max: Time) -> Self {
        self.max = Some(max);
        self
    }

    /// Times before it are off in both columns.
    pub fn min(mut self, min: Time) -> Self {
        self.min = Some(min);
        self
    }

    /// Runs with the time picked, and with `None` when the field is cleared.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Option<Time>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Minutes between the options of the minute column. Default 15.
    pub fn step(mut self, step: u8) -> Self {
        self.step = step;
        self
    }

    pub fn value(mut self, value: Option<Time>) -> Self {
        self.value = value;
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
}

struct Column {
    active: Option<usize>,
    id: ElementId,
    label: SharedString,
    on_hover: PickHandler,
    on_pick: PickHandler,
    /// Per row: the text, whether it is off and whether it is the value.
    rows: Rc<Vec<(SharedString, bool, bool)>>,
    scroll: Entity<ListScroll>,
    show_focus: bool,
}

fn column(column: Column, cx: &mut App) -> AnyElement {
    let theme = cx.theme();
    let colors = theme.colors.clone();
    let (width, head, row_height) = sizes(theme.density);
    let size = theme.density.text_size() - px(1.0);
    let head_size = theme.density.text_size() - px(2.0);
    let Column {
        active,
        id,
        label,
        on_hover,
        on_pick,
        rows,
        scroll,
        show_focus,
    } = column;
    let count = rows.len();
    let handle = scroll.update(cx, |scroll, _| scroll.follow(active, 2));
    let rows_id = (id.clone(), "rows");

    div()
        .id(id)
        .role(Role::Group)
        .aria_label(label.clone())
        .flex()
        .flex_col()
        .flex_none()
        .w(width)
        .bg(colors.bg)
        .child(
            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .h(head)
                .border_b_1()
                .border_color(colors.line)
                .bg(colors.surface)
                .text_color(colors.ink_muted)
                .text_size(head_size)
                .child(label),
        )
        .child(
            div()
                .h(row_height * (count as f32).min(VISIBLE_ROWS))
                .child(
                    uniform_list(rows_id, count, move |range, window, cx| {
                        let colors = cx.theme().colors.clone();

                        range
                            .map(|index| {
                                let (text, off, pressed) = rows[index].clone();
                                let is_active = active == Some(index);
                                let (pick, hover) = (on_pick.clone(), on_hover.clone());
                                let fade =
                                    Fade::keyed(("fade", index), usize::from(pressed), window, cx);
                                let (background, color) = if pressed {
                                    (colors.primary, colors.on_primary)
                                } else if off {
                                    (colors.bg, colors.ink_subtle)
                                } else {
                                    (colors.bg, colors.ink)
                                };
                                let hover_background = if pressed || off {
                                    background
                                } else {
                                    colors.surface_hover
                                };

                                div()
                                    .id(("option", index))
                                    .role(Role::Button)
                                    .aria_label(text.clone())
                                    .aria_toggled(if pressed {
                                        Toggled::True
                                    } else {
                                        Toggled::False
                                    })
                                    .relative()
                                    .flex()
                                    .w_full()
                                    .items_center()
                                    .justify_center()
                                    .h(row_height)
                                    .border_b_1()
                                    .border_color(colors.line)
                                    .bg(fade.color([
                                        background,
                                        hover_background,
                                        hover_background,
                                    ]))
                                    .text_color(color)
                                    .font_family(tokens::FONT_MONO)
                                    .font_features(tabular())
                                    .font_weight(FontWeight::NORMAL)
                                    .text_size(size)
                                    .line_height(size)
                                    .when(!off, |row| {
                                        fade.track_with(row, move |hovered, window, cx| {
                                            if hovered {
                                                hover(index, window, cx);
                                            }
                                        })
                                        .cursor_pointer()
                                        .on_click(move |_, window, cx| pick(index, window, cx))
                                    })
                                    .child(text)
                                    .when(show_focus && is_active, |row| {
                                        row.child(
                                            div()
                                                .absolute()
                                                .inset(if pressed { px(2.0) } else { px(0.0) })
                                                .border_2()
                                                .border_color(if pressed {
                                                    colors.on_primary
                                                } else {
                                                    colors.focus
                                                }),
                                        )
                                    })
                                    .a11y_disabled(off)
                            })
                            .collect()
                    })
                    .track_scroll(&handle)
                    .size_full(),
                ),
        )
        .into_any_element()
}

impl RenderOnce for InputTime {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let anchorage = anchorage(&self.id, window, cx);
        let clock = Clock::new(self.step, self.min, self.max);
        let face = match self.value {
            Some(time) => Face::Mono(time.to_string().into()),
            None => Face::MonoPlaceholder(
                self.options
                    .placeholder
                    .clone()
                    .unwrap_or_else(|| "--:--".into()),
            ),
        };
        let frozen = self.options.disabled || self.options.locked;
        let report = {
            let on_change = self.on_value_change.clone();

            Rc::new(
                move |value: Option<Time>, window: &mut Window, cx: &mut App| {
                    if let Some(on_change) = &on_change {
                        on_change(&value, window, cx);
                    }
                },
            )
        };
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let panel_focus = window
                .use_keyed_state((self.id.clone(), "panel-focus"), cx, |_, cx| {
                    cx.focus_handle()
                })
                .read(cx)
                .clone();
            let value = self.value;
            let hour_of = |value: Option<Time>| value.map(|time| time.hour);
            let hour_row = hour_of(value)
                .and_then(|hour| clock.hours.iter().position(|&item| item == hour))
                .or_else(|| {
                    clock
                        .hours
                        .iter()
                        .position(|&hour| !clock.is_hour_off(hour))
                })
                .unwrap_or(0);
            let minute_row = value
                .and_then(|time| clock.minutes.iter().position(|&item| item == time.minute))
                .or_else(|| {
                    clock
                        .minutes
                        .iter()
                        .position(|&minute| !clock.is_minute_off(hour_of(value), minute))
                })
                .unwrap_or(0);
            let nav = window.use_keyed_state((self.id.clone(), "nav"), cx, |_, _| Nav {
                column: 0,
                rows: [hour_row, minute_row],
            });
            let show_focus =
                panel_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
            let (active_column, rows) = {
                let nav = nav.read(cx);

                (nav.column, nav.rows)
            };
            let pick_hour = {
                let (report, nav, clock) = (report.clone(), nav.clone(), clock.clone());

                Rc::new(move |row: usize, window: &mut Window, cx: &mut App| {
                    let hour = clock.hours[row];

                    if clock.is_hour_off(hour) {
                        return;
                    }

                    let minute = value
                        .map(|time| time.minute)
                        .filter(|&minute| clock.allows(hour, minute))
                        .or_else(|| clock.first_minute(hour));

                    nav.update(cx, |nav, _| {
                        nav.column = 0;
                        nav.rows[0] = row;
                    });

                    if let Some(time) = minute.and_then(|minute| Time::new(hour, minute)) {
                        report(Some(time), window, cx);
                    }
                })
            };
            let pick_minute = {
                let (layer, report, clock) = (layer.clone(), report.clone(), clock.clone());

                Rc::new(move |row: usize, window: &mut Window, cx: &mut App| {
                    let minute = clock.minutes[row];
                    let hour = hour_of(value).or_else(|| {
                        clock
                            .hours
                            .iter()
                            .copied()
                            .find(|&hour| clock.allows(hour, minute))
                    });

                    if clock.is_minute_off(hour_of(value), minute) {
                        return;
                    }

                    layer.set(false, window, cx);

                    if let Some(time) = hour.and_then(|hour| Time::new(hour, minute)) {
                        report(Some(time), window, cx);
                    }
                })
            };
            let hover = |index: usize| -> PickHandler {
                let nav = nav.clone();

                Rc::new(move |row, _, cx| {
                    nav.update(cx, |nav, cx| {
                        nav.column = index;
                        nav.rows[index] = row;
                        cx.notify();
                    });
                })
            };
            let hour_rows: Vec<_> = clock
                .hours
                .iter()
                .map(|&hour| {
                    (
                        format!("{hour:02}").into(),
                        clock.is_hour_off(hour),
                        hour_of(value) == Some(hour),
                    )
                })
                .collect();
            let minute_rows: Vec<_> = clock
                .minutes
                .iter()
                .map(|&minute| {
                    (
                        format!("{minute:02}").into(),
                        clock.is_minute_off(hour_of(value), minute),
                        value.is_some_and(|time| time.minute == minute),
                    )
                })
                .collect();
            let (hour_scroll, minute_scroll) = (
                list_scroll(&(self.id.clone(), "hours").into(), window, cx),
                list_scroll(&(self.id.clone(), "minutes").into(), window, cx),
            );
            let columns = [
                column(
                    Column {
                        active: Some(rows[0]),
                        id: (self.id.clone(), "hour").into(),
                        label: cx.text(Text::TimePickerHour),
                        on_hover: hover(0),
                        on_pick: pick_hour.clone(),
                        rows: Rc::new(hour_rows.clone()),
                        scroll: hour_scroll,
                        show_focus: show_focus && active_column == 0,
                    },
                    cx,
                ),
                column(
                    Column {
                        active: Some(rows[1]),
                        id: (self.id.clone(), "minute").into(),
                        label: cx.text(Text::TimePickerMinute),
                        on_hover: hover(1),
                        on_pick: pick_minute.clone(),
                        rows: Rc::new(minute_rows.clone()),
                        scroll: minute_scroll,
                        show_focus: show_focus && active_column == 1,
                    },
                    cx,
                ),
            ];
            let off = [
                hour_rows.iter().map(|row| row.1).collect::<Vec<_>>(),
                minute_rows.iter().map(|row| row.1).collect::<Vec<_>>(),
            ];
            let keys_layer = layer.clone();
            let element = panel_box(&anchorage, &layer, cx)
                .min_w(px(0.0))
                .id((self.id.clone(), "panel"))
                .track_focus(&panel_focus)
                .on_key_down(move |event, window, cx| {
                    let key = event.keystroke.key.as_str();
                    let (column, current) = {
                        let nav = nav.read(cx);

                        (nav.column, nav.rows)
                    };

                    match key {
                        "enter" | "space" if column == 0 => pick_hour(current[0], window, cx),
                        "enter" | "space" => pick_minute(current[1], window, cx),
                        "tab" => {
                            let target = if event.keystroke.modifiers.shift {
                                column.checked_sub(1)
                            } else {
                                Some(column + 1).filter(|&next| next < 2)
                            };

                            let Some(target) = target else {
                                keys_layer.set(false, window, cx);
                                return;
                            };

                            nav.update(cx, |nav, cx| {
                                nav.column = target;
                                cx.notify();
                            });
                        }
                        "up" | "down" => {
                            let step: isize = if key == "down" { 1 } else { -1 };
                            let rows_off = &off[column];
                            let mut row = current[column] as isize + step;

                            while rows_off.get(row as usize).copied().unwrap_or(false) {
                                row += step;
                            }

                            if row < 0 || row as usize >= rows_off.len() {
                                cx.stop_propagation();
                                return;
                            }

                            nav.update(cx, |nav, cx| {
                                nav.rows[column] = row as usize;
                                cx.notify();
                            });
                        }
                        _ => return,
                    }

                    cx.stop_propagation();
                })
                .child(
                    div()
                        .flex()
                        .gap(px(1.0))
                        .bg(cx.theme().colors.line)
                        .children(columns),
                )
                .into_any_element();

            Panel {
                element,
                focus: Some(panel_focus),
                start: None,
            }
        });
        let clear: Option<Handler> = self.value.map(|_| {
            let report = report.clone();

            Rc::new(move |window: &mut Window, cx: &mut App| report(None, window, cx)) as Handler
        });

        Picker {
            anchorage,
            aria_label: self
                .options
                .label
                .clone()
                .or(self.options.aria_label.clone())
                .unwrap_or_else(|| cx.text(Text::TimePickerLabel)),
            clear,
            face,
            focus,
            icon: IconName::Schedule,
            id: self.id,
            layer,
            open_keys: OPEN_KEYS,
            options: self.options,
            panel,
        }
        .render(window, cx)
    }
}
