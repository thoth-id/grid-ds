use super::calendar::{Day, day_cell, grid, language, month_head, sizes, weekday_names};
use super::input::{Options, input_affixes, input_options};
use super::open::{OpenProps, open_api};
use super::picker::{Face, Handler, OPEN_KEYS, Panel, Picker, anchorage, panel_box};
use crate::core::dates::{
    Date, DateRange, Weekday, calendar_target, format_short, month_grid, range_presets,
};
use crate::icon_name::IconName;
use crate::shared::{Fade, cell_ring};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, SPACE_3, SPACE_4};
use gpui::{
    AnyElement, App, Edges, ElementId, Entity, FocusHandle, InteractiveElement, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement, Styled, Window,
    accesskit::Toggled, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Option<DateRange>, &mut Window, &mut App)>;

/// Narrower windows than this show one month, with the presets in a row above it.
const NARROW: f32 = 640.0;

/// The pick in progress: the first day clicked, the day under the pointer and the month shown.
struct Draft {
    anchor: Option<Date>,
    hover: Option<Date>,
    focus: Date,
    view: Date,
}

impl Draft {
    /// Moves the focus and scrolls the months so that it stays visible.
    fn focus_on(&mut self, date: Date, months: i32) {
        self.focus = date;

        if date < self.view {
            self.view = date.first_of_month();
        } else if date >= self.view.add_months(months) {
            self.view = date.first_of_month().add_months(1 - months);
        }
    }

    fn shown(&self, value: Option<DateRange>) -> Option<DateRange> {
        match self.anchor {
            Some(anchor) => Some(DateRange::between(anchor, self.hover.unwrap_or(anchor))),
            None => value,
        }
    }
}

/// A named range for the column beside the months.
#[derive(Clone)]
pub struct DateRangePreset {
    label: SharedString,
    range: DateRange,
}

impl DateRangePreset {
    pub fn new(label: impl Into<SharedString>, range: DateRange) -> Self {
        Self {
            label: label.into(),
            range,
        }
    }
}

/// A field for a start and an end day. It opens two months side by side with a column of
/// presets. The first click sets one end, the pointer previews the range and the second click
/// sets the other end and closes; the later day can be picked first. The keyboard moves with the
/// arrows, Page Up and Page Down, Home and End, picks with Enter and closes with Esc.
#[derive(IntoElement)]
pub struct InputDateRange {
    id: ElementId,
    language: Option<Language>,
    max: Option<Date>,
    min: Option<Date>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    presets: Option<Vec<DateRangePreset>>,
    show_presets: bool,
    today: Option<Date>,
    value: Option<DateRange>,
    week_start: Weekday,
}

impl InputDateRange {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            language: None,
            max: None,
            min: None,
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            presets: None,
            show_presets: true,
            today: None,
            value: None,
            week_start: Weekday::default(),
        }
    }

    /// Sets the language of the dates and of the month and weekday names. Default: the language of
    /// the app texts.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Days after it cannot be picked.
    pub fn max(mut self, max: Date) -> Self {
        self.max = Some(max);
        self
    }

    /// Days before it cannot be picked.
    pub fn min(mut self, min: Date) -> Self {
        self.min = Some(min);
        self
    }

    /// Runs with the range picked, and with `None` when the field is cleared.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Option<DateRange>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Replaces the default presets: Today, Last 7 days, Last 30 days, This month and Last month.
    /// One that reaches outside `min` and `max` is shown but cannot be used.
    pub fn presets(mut self, presets: impl IntoIterator<Item = DateRangePreset>) -> Self {
        self.presets = Some(presets.into_iter().collect());
        self
    }

    /// Hides the column of presets. Default true.
    pub fn show_presets(mut self, show: bool) -> Self {
        self.show_presets = show;
        self
    }

    /// Sets the day marked as today and the end of the default presets. The standard library has no
    /// local date, so the app gives it; without it the UTC date is used.
    pub fn today(mut self, today: Date) -> Self {
        self.today = Some(today);
        self
    }

    pub fn value(mut self, value: Option<DateRange>) -> Self {
        self.value = value;
        self
    }

    /// Sets the first column of the months. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
}

struct Months<'a> {
    id: &'a ElementId,
    draft: &'a Entity<Draft>,
    language: Language,
    limits: (Option<Date>, Option<Date>),
    pick: Rc<dyn Fn(Date, &mut Window, &mut App)>,
    show_ring: bool,
    today: Date,
    value: Option<DateRange>,
    week_start: Weekday,
}

fn month_view(
    month: Date,
    previous: bool,
    next: bool,
    count: i32,
    parts: &Months,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let draft = parts.draft.read(cx);
    let shown = draft.shown(parts.value);
    let focus = draft.focus;
    let step = |months: i32| {
        let draft = parts.draft.clone();

        Rc::new(move |_: &mut Window, cx: &mut App| {
            draft.update(cx, |draft, cx| {
                draft.view = draft.view.add_months(months);
                cx.notify();
            });
        }) as Handler
    };
    let (min, max) = parts.limits;
    let cells = month_grid(month, parts.week_start).into_iter().map(|date| {
        let (cell, _) = sizes(cx.theme().density);

        if date.month != month.month {
            return div()
                .flex_none()
                .size(cell)
                .bg(cx.theme().colors.surface)
                .into_any_element();
        }

        let disabled = min.is_some_and(|min| date < min) || max.is_some_and(|max| date > max);
        let edge = shown.is_some_and(|range| date == range.start || date == range.end);
        let click = {
            let (draft, pick) = (parts.draft.clone(), parts.pick.clone());

            Rc::new(move |window: &mut Window, cx: &mut App| {
                draft.update(cx, |draft, cx| {
                    draft.focus_on(date, count);
                    cx.notify();
                });
                pick(date, window, cx);
            }) as Handler
        };
        let hover = {
            let draft = parts.draft.clone();

            Rc::new(move |hovered: bool, _: &mut Window, cx: &mut App| {
                if !hovered {
                    return;
                }

                draft.update(cx, |draft, cx| {
                    if draft.anchor.is_some() && draft.hover != Some(date) {
                        draft.hover = Some(date);
                        cx.notify();
                    }
                });
            }) as Rc<dyn Fn(bool, &mut Window, &mut App)>
        };

        day_cell(
            (parts.id.clone(), format!("day-{date}")),
            Day {
                date,
                disabled,
                focused: parts.show_ring && date == focus,
                in_range: !edge && shown.is_some_and(|range| range.contains(date)),
                language: parts.language,
                outside: false,
                selected: edge,
                today: date == parts.today,
            },
            Some(click),
            Some(hover),
            window,
            cx,
        )
    });
    let cells = cells.collect::<Vec<_>>();

    div()
        .flex()
        .flex_col()
        .flex_none()
        .child(month_head(
            &(parts.id.clone(), format!("head-{}", month)).into(),
            month,
            parts.language,
            previous.then(|| step(-1)),
            next.then(|| step(1)),
            window,
            cx,
        ))
        .child(
            grid(cx)
                .children(weekday_names(parts.week_start, parts.language, cx))
                .children(cells),
        )
        .into_any_element()
}

fn preset_button(
    id: ElementId,
    focus: FocusHandle,
    label: SharedString,
    pressed: bool,
    disabled: bool,
    narrow: bool,
    ring_lines: Edges<bool>,
    on_click: Handler,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let fade = Fade::keyed(id.clone(), usize::from(pressed), window, cx);
    let shows_focus =
        !disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let theme = cx.theme();
    let colors = &theme.colors;
    let (background, text) = if pressed {
        (colors.primary, colors.on_primary)
    } else if disabled {
        (colors.surface, colors.ink_subtle)
    } else {
        (colors.surface, colors.ink)
    };

    let hover = if pressed || disabled {
        background
    } else {
        colors.surface_hover
    };

    div()
        .id(id)
        .role(Role::Button)
        .aria_label(label.clone())
        .aria_toggled(if pressed {
            Toggled::True
        } else {
            Toggled::False
        })
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .h(theme.density.control_height())
        .px(if narrow { SPACE_4 } else { SPACE_3 })
        .bg(fade.color([background, hover, hover]))
        .text_color(text)
        .font_family(tokens::FONT_SANS)
        .text_size(px(13.0))
        .border_color(colors.line)
        .when(narrow, |button| button.border_r_1())
        .when(!narrow, |button| button.border_b_1())
        .when(!disabled, |button| {
            fade.track(button)
                .track_focus(&focus.tab_stop(true))
                .cursor_pointer()
                .on_click(move |_, window, cx| on_click(window, cx))
        })
        .child(label)
        .when(shows_focus, |button| {
            button.child(cell_ring(ring_lines, cx))
        })
        .a11y_disabled(disabled)
        .into_any_element()
}

impl RenderOnce for InputDateRange {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let anchorage = anchorage(&self.id, window, cx);
        let language = language(self.language, cx);
        let today = self.today.unwrap_or_else(Date::today_utc);
        let placeholder = self
            .options
            .placeholder
            .clone()
            .unwrap_or_else(|| cx.text(Text::DateRangePlaceholder));
        let face = match self.value {
            Some(range) => Face::Tabular(cx.text_with(
                Text::DateRangeTo,
                &[
                    ("start", &format_short(range.start, language)),
                    ("end", &format_short(range.end, language)),
                ],
            )),
            None => Face::Placeholder(placeholder),
        };
        let frozen = self.options.disabled || self.options.locked;
        let report = {
            let on_change = self.on_value_change.clone();

            Rc::new(
                move |value: Option<DateRange>, window: &mut Window, cx: &mut App| {
                    if let Some(on_change) = &on_change {
                        on_change(&value, window, cx);
                    }
                },
            )
        };
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let grid_focus = window
                .use_keyed_state((self.id.clone(), "grid-focus"), cx, |_, cx| {
                    cx.focus_handle()
                })
                .read(cx)
                .clone();
            let start = self.value.map_or(today, |range| range.start);
            let draft = window.use_keyed_state((self.id.clone(), "draft"), cx, |_, _| Draft {
                anchor: None,
                hover: None,
                focus: start,
                view: start.first_of_month(),
            });
            let narrow = window.viewport_size().width < px(NARROW);
            let count = if narrow { 1 } else { 2 };
            let limits = (self.min, self.max);
            let blocked = move |date: Date| {
                limits.0.is_some_and(|min| date < min) || limits.1.is_some_and(|max| date > max)
            };
            let commit = {
                let (layer, report) = (layer.clone(), report.clone());

                move |range: DateRange, window: &mut Window, cx: &mut App| {
                    layer.set(false, window, cx);
                    report(Some(range), window, cx);
                }
            };
            let pick: Rc<dyn Fn(Date, &mut Window, &mut App)> = {
                let (draft, commit) = (draft.clone(), commit.clone());

                Rc::new(move |date, window, cx| {
                    if blocked(date) {
                        return;
                    }

                    let anchor = draft.read(cx).anchor;

                    match anchor {
                        None => draft.update(cx, |draft, cx| {
                            draft.anchor = Some(date);
                            draft.hover = Some(date);
                            cx.notify();
                        }),
                        Some(first) => commit(DateRange::between(first, date), window, cx),
                    }
                })
            };
            let show_ring =
                grid_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
            let parts = Months {
                id: &self.id,
                draft: &draft,
                language,
                limits,
                pick: pick.clone(),
                show_ring,
                today,
                value: self.value,
                week_start: self.week_start,
            };
            let first = draft.read(cx).view;
            let months = (0..count)
                .map(|offset| {
                    month_view(
                        first.add_months(offset),
                        offset == 0,
                        offset == count - 1,
                        count,
                        &parts,
                        window,
                        cx,
                    )
                })
                .collect::<Vec<_>>();
            // The last preset that Tab reaches: past it the panel closes.
            let mut last_stop = None;
            let presets = self.show_presets.then(|| {
                let presets = self.presets.clone().unwrap_or_else(|| {
                    range_presets(today)
                        .into_iter()
                        .map(|(text, range)| DateRangePreset::new(cx.text(text), range))
                        .collect()
                });
                let buttons = presets
                    .into_iter()
                    .enumerate()
                    .map(|(index, preset)| {
                        let range = preset.range;
                        let click: Handler = {
                            let commit = commit.clone();

                            Rc::new(move |window, cx| commit(range, window, cx))
                        };

                        let id: ElementId = (self.id.clone(), format!("preset-{index}")).into();
                        let is_blocked = blocked(range.start) || blocked(range.end);
                        let focus = window
                            .use_keyed_state((id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
                            .read(cx)
                            .clone();

                        if !is_blocked {
                            last_stop = Some(focus.clone());
                        }

                        preset_button(
                            id,
                            focus,
                            preset.label,
                            self.value == Some(range),
                            is_blocked,
                            narrow,
                            // Same sides as the React presets: the column has no line past its left
                            // edge, the row of a narrow window none above it.
                            Edges {
                                top: !narrow,
                                right: true,
                                bottom: true,
                                left: narrow && index > 0,
                            },
                            click,
                            window,
                            cx,
                        )
                    })
                    .collect::<Vec<_>>();

                div()
                    .flex()
                    .flex_none()
                    .when(narrow, |column| column.flex_row().flex_wrap().border_b_1())
                    .when(!narrow, |column| {
                        // The React column is 136px of content plus its border.
                        column.flex_col().w(px(137.0)).border_r_1()
                    })
                    .border_color(cx.theme().colors.line)
                    .bg(cx.theme().colors.surface)
                    .children(buttons)
            });
            let keys_layer = layer.clone();
            let days = grid_focus.clone();
            let (key_draft, key_pick) = (draft.clone(), pick);
            let week_start = self.week_start;
            let separators = months.len();
            let months = months.into_iter().enumerate().map(|(index, month)| {
                div()
                    .when(index + 1 < separators, |cell| {
                        cell.border_r_1().border_color(cx.theme().colors.line)
                    })
                    .child(month)
            });
            let element = panel_box(&anchorage, &layer, cx)
                .min_w(px(0.0))
                .id((self.id.clone(), "panel"))
                .role(Role::Grid)
                .track_focus(&grid_focus.clone().tab_stop(true))
                .flex()
                .when(narrow, |panel| panel.flex_col())
                .on_key_down(move |event, window, cx| {
                    let key = event.keystroke.key.as_str();
                    let on_days = days.is_focused(window);

                    // Tab goes from the days to the presets, and out of the panel at either end.
                    if key == "tab" {
                        let is_end = if event.keystroke.modifiers.shift {
                            on_days
                        } else {
                            last_stop.as_ref().is_none_or(|stop| stop.is_focused(window))
                        };

                        if is_end {
                            keys_layer.set(false, window, cx);
                        }

                        return;
                    }

                    // A preset takes its own keys, and the field must not get them.
                    if !on_days {
                        if key != "escape" {
                            cx.stop_propagation();
                        }

                        return;
                    }

                    let current = key_draft.read(cx).focus;

                    match key {
                        "enter" | "space" => key_pick(current, window, cx),
                        _ => {
                            let Some(target) = calendar_target(key, current, week_start) else {
                                return;
                            };

                            key_draft.update(cx, |draft, cx| {
                                draft.focus_on(target, count);

                                if draft.anchor.is_some() {
                                    draft.hover = Some(target);
                                }

                                cx.notify();
                            });
                        }
                    }

                    cx.stop_propagation();
                })
                .children(presets)
                .child(div().flex().children(months))
                .into_any_element();

            Panel {
                element,
                focus: Some(grid_focus),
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
                .unwrap_or_else(|| cx.text(Text::DateRangeLabel)),
            clear,
            face,
            focus,
            icon: IconName::CalendarToday,
            id: self.id,
            layer,
            open_keys: OPEN_KEYS,
            options: self.options,
            panel,
        }
        .render(window, cx)
    }
}
