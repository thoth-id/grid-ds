use super::Tone;
use super::calendar::language;
use super::icon::Icon;
use super::popover::{Align, Popover};
use super::schedule_event::ScheduleEvent;
use crate::core::dates::{Date, Weekday, weekday_short};
use crate::core::schedule::{
    Arrow, DateTime, Span, format_day_long, format_span, format_time, month_step, month_weeks,
};
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{Fade, focus_ring, raised_ring, tabular};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Div, ElementId, FocusHandle, FontWeight, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, Stateful, Window, div, prelude::*, px,
};
use std::collections::HashMap;
use std::rc::Rc;

type DayHandler = Rc<dyn Fn(&Date, &mut Window, &mut App)>;
type SelectHandler = Rc<dyn Fn(&ScheduleEvent, &mut Window, &mut App)>;

/// What a chip says and how it looks.
pub(crate) struct ChipContent {
    pub icon: Option<IconName>,
    /// The name for screen readers: title, when and status.
    pub label: SharedString,
    pub time: Option<SharedString>,
    pub title: SharedString,
    pub tone: Tone,
    /// Taller, for a list where the whole time range fits.
    pub wide: bool,
}

/// Returns a small button for an event, in a month cell, in the all-day row of a time grid or in a
/// list. Add `on_click` and keys to the result.
pub(crate) fn chip(
    id: impl Into<ElementId>,
    content: ChipContent,
    focus: &FocusHandle,
    tab_stop: bool,
    window: &mut Window,
    cx: &mut App,
) -> Stateful<Div> {
    let id: ElementId = id.into();
    let fade = Fade::new(id.clone(), window, cx);
    let theme = cx.theme();
    let colors = &theme.colors;
    let size = theme.density.text_size();
    let ChipContent {
        icon,
        label,
        time,
        title,
        tone,
        wide,
    } = content;
    let (fill, border, text, icon_color) = match tone {
        Tone::Warning => (
            colors.warning_bg,
            colors.warning_bg,
            colors.ink,
            colors.warning,
        ),
        Tone::Danger => (
            colors.danger_bg,
            colors.danger_bg,
            colors.danger,
            colors.danger,
        ),
        _ => (colors.surface_hover, colors.line, colors.ink, colors.ink),
    };
    let hover = colors.surface_pressed;
    let is_neutral = !matches!(tone, Tone::Warning | Tone::Danger);
    let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

    let rest = fill;
    let hover = if is_neutral { hover } else { rest };

    fade.track(div().id(id))
        .role(Role::Button)
        .aria_label(label)
        .track_focus(&focus.clone().tab_stop(tab_stop))
        .relative()
        .flex()
        .items_center()
        .gap(tokens::SPACE_1)
        .w_full()
        .min_w_0()
        .when(!wide, |chip| chip.h(size + px(6.0)).px(tokens::SPACE_1))
        .when(wide, |chip| {
            chip.min_h(theme.density.control_height())
                .px(tokens::SPACE_2)
                .py(tokens::SPACE_1)
        })
        .border_1()
        .border_color(border)
        .bg(fade.color([rest, hover, hover]))
        .text_color(text)
        .font_family(tokens::FONT_SANS)
        .text_size(size - px(2.0))
        .line_height(px(16.0))
        .cursor_pointer()
        .when_some(icon, |chip, icon| {
            chip.child(
                div()
                    .flex_none()
                    .text_color(icon_color)
                    .child(Icon::new(icon).size(px(12.0))),
            )
        })
        .when_some(time, |chip, time| {
            chip.child(
                div()
                    .flex_none()
                    .text_color(if tone == Tone::Danger {
                        text
                    } else {
                        colors.ink_muted
                    })
                    .font_family(tokens::FONT_MONO)
                    .font_features(tabular())
                    .text_size(px(11.0))
                    .child(time),
            )
        })
        .child(
            div()
                .min_w_0()
                .overflow_hidden()
                .text_ellipsis()
                .whitespace_nowrap()
                .font_weight(FontWeight::MEDIUM)
                .when(tone == Tone::Danger, |title| title.line_through())
                .child(title),
        )
        .when(shows_focus, |chip| {
            chip.child(raised_ring(focus_ring(px(1.0), cx)))
        })
}

/// Returns the content of a chip for `event`.
pub(crate) fn event_chip(
    event: &ScheduleEvent,
    span: &Span,
    language: Language,
    wide: bool,
    cx: &App,
) -> ChipContent {
    let when = if span.all_day {
        cx.text(Text::ScheduleAllDay).to_string()
    } else {
        format_span(span, language)
    };
    let label = [
        Some(event.title.to_string()),
        Some(when),
        event.status_text(false, cx).map(|s| s.to_string()),
    ]
    .into_iter()
    .flatten()
    .filter(|part| !part.is_empty())
    .collect::<Vec<_>>()
    .join(", ");
    let time = match (span.all_day, wide) {
        (true, _) => None,
        (false, true) => Some(format_span(span, language)),
        (false, false) => Some(format_time(span.start.time, language)),
    };

    ChipContent {
        icon: event.icon(),
        label: label.into(),
        time: time.map(Into::into),
        title: event.title.clone(),
        tone: event.tone,
        wide,
    }
}

/// A month of days as cells that share borders. Each day lists up to `max_events` events; the
/// rest collapse to "+N more", which opens a popover with the whole day.
///
/// The day numbers are one tab stop: the arrow keys move by day and week, and Tab then reaches the
/// events of that day and its "+N more".
#[derive(IntoElement)]
pub struct MonthView {
    id: ElementId,
    date: Option<Date>,
    events: Vec<ScheduleEvent>,
    label: Option<SharedString>,
    language: Option<Language>,
    max_events: usize,
    now: Option<DateTime>,
    on_day_click: Option<DayHandler>,
    on_select: Option<SelectHandler>,
    week_start: Weekday,
}

impl MonthView {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            date: None,
            events: Vec::new(),
            label: None,
            language: None,
            max_events: 3,
            now: None,
            on_day_click: None,
            on_select: None,
            week_start: Weekday::default(),
        }
    }

    /// Any day of the month shown. Default: the day of `now`.
    pub fn date(mut self, date: Date) -> Self {
        self.date = Some(date);
        self
    }

    /// Timed events show their start time; all-day and multi-day ones show on every day they cover.
    pub fn events(mut self, events: impl IntoIterator<Item = ScheduleEvent>) -> Self {
        self.events = events.into_iter().collect();
        self
    }

    /// Names the grid for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the language of weekday names and times. Default: the language of the app texts.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Events per day before "+N more". Default 3.
    pub fn max_events(mut self, max_events: usize) -> Self {
        self.max_events = max_events;
        self
    }

    /// Sets what counts as today. The standard library has no local time, so the app gives it;
    /// without it the UTC time is used. Only the day matters here.
    pub fn now(mut self, now: DateTime) -> Self {
        self.now = Some(now);
        self
    }

    /// Runs on the day number, for creating something on that day or going to its day view.
    pub fn on_day_click(
        mut self,
        handler: impl Fn(&Date, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_day_click = Some(Rc::new(handler));
        self
    }

    /// Runs on an event, in the cell or in the popover.
    pub fn on_select(
        mut self,
        handler: impl Fn(&ScheduleEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Sets the first column. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }
}

impl RenderOnce for MonthView {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let language = language(self.language, cx);
        let today = self.now.unwrap_or_else(DateTime::now_utc).date;
        let base = self.date.unwrap_or(today);
        let weeks = month_weeks(base, self.week_start);
        let (first, last) = (weeks[0][0], weeks[weeks.len() - 1][6]);
        let spans: Vec<Span> = self.events.iter().map(ScheduleEvent::span).collect();
        let mut order: Vec<usize> = (0..spans.len()).collect();

        order.sort_by(|&a, &b| spans[a].order(&spans[b]));

        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let size = density.text_size();
        let day_size = if density == Density::Comfortable {
            px(32.0)
        } else {
            px(24.0)
        };
        let focused_day =
            window.use_keyed_state((self.id.clone(), "focused"), cx, |_, _| None::<Date>);
        let handles: HashMap<Date, FocusHandle> = weeks
            .iter()
            .flatten()
            .map(|&day| {
                let handle = window
                    .use_keyed_state((self.id.clone(), format!("day-{day}")), cx, |_, cx| {
                        cx.focus_handle()
                    })
                    .read(cx)
                    .clone();

                (day, handle)
            })
            .collect();

        if let Some((&day, _)) = handles.iter().find(|(_, handle)| handle.is_focused(window)) {
            focused_day.update(cx, |focused, _| *focused = Some(day));
        }

        let roving = focused_day
            .read(cx)
            .filter(|day| (first..=last).contains(day))
            .unwrap_or(base);
        let handles = Rc::new(handles);
        let months_day = base.month;

        let head = div()
            .id((self.id.clone(), "head"))
            .flex()
            .role(Role::Row)
            .bg(colors.surface)
            .children(weeks[0].iter().enumerate().map(|(column, day)| {
                div()
                    .id((self.id.clone(), format!("weekday-{column}")))
                    .role(Role::ColumnHeader)
                    .flex_1()
                    .min_w_0()
                    .px(tokens::SPACE_3)
                    .py(tokens::SPACE_2)
                    .when(column > 0, |cell| {
                        cell.border_l_1().border_color(colors.line)
                    })
                    .text_color(colors.ink_muted)
                    .text_size(size - px(1.0))
                    .font_weight(FontWeight::MEDIUM)
                    .child(weekday_short(language, day.weekday()))
            }));

        let rows: Vec<_> = weeks
            .iter()
            .map(|week| {
                div()
                    .id((self.id.clone(), format!("week-{}", week[0])))
                    .flex()
                    .role(Role::Row)
                    .border_t_1()
                    .border_color(colors.line)
                    .children(week.iter().enumerate().map(|(column, &day)| {
                        let day_events: Vec<usize> = order
                            .iter()
                            .copied()
                            .filter(|&index| spans[index].on(day))
                            .collect();
                        let full = format_day_long(day, language);
                        let is_roving = day == roving;
                        let is_today = day == today;
                        let handle = handles[&day].clone();
                        let shows_focus =
                            handle.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                        let count = day_events.len();
                        let count_label = if count > 0 {
                            format!(", {}", cx.text_count(Text::ScheduleEvents, count))
                        } else {
                            String::new()
                        };
                        let on_click = self.on_day_click.clone();
                        let keys = handles.clone();
                        let chip_for = |index: usize,
                                        wide: bool,
                                        tab_stop: bool,
                                        window: &mut Window,
                                        cx: &mut App| {
                            let event = &self.events[index];
                            let focus = window
                                .use_keyed_state(
                                    (self.id.clone(), format!("chip-{day}-{}-{wide}", event.id)),
                                    cx,
                                    |_, cx| cx.focus_handle(),
                                )
                                .read(cx)
                                .clone();
                            let select = self.on_select.clone();
                            let owned = event.clone();
                            let content = event_chip(event, &spans[index], language, wide, cx);

                            chip(
                                (self.id.clone(), format!("event-{day}-{}-{wide}", event.id)),
                                content,
                                &focus,
                                tab_stop,
                                window,
                                cx,
                            )
                            .on_click(move |_, window, cx| {
                                if let Some(select) = &select {
                                    select(&owned, window, cx);
                                }
                            })
                            .into_any_element()
                        };
                        let visible: Vec<AnyElement> = day_events
                            .iter()
                            .take(self.max_events)
                            .map(|&index| chip_for(index, false, is_roving, window, cx))
                            .collect();
                        let more = (count > self.max_events).then(|| {
                            let text = cx.text_with(
                                Text::ScheduleMore,
                                &[("n", &(count - self.max_events))],
                            );
                            let focus = window
                                .use_keyed_state(
                                    (self.id.clone(), format!("more-focus-{day}")),
                                    cx,
                                    |_, cx| cx.focus_handle(),
                                )
                                .read(cx)
                                .clone();
                            let shows_focus = focus.is_focused(window)
                                && crate::shared::keyboard_focus(window, cx);
                            let (hover, ink) = (colors.surface_hover, colors.ink);
                            let trigger = div()
                                .id((self.id.clone(), format!("more-{day}")))
                                .role(Role::Button)
                                .aria_label(text.clone())
                                .track_focus(&focus.tab_stop(is_roving))
                                .relative()
                                .flex()
                                .items_center()
                                .self_start()
                                .h(px(20.0))
                                .px(tokens::SPACE_1)
                                .text_color(colors.ink_muted)
                                .text_size(px(12.0))
                                .line_height(px(20.0))
                                .font_weight(FontWeight::MEDIUM)
                                .cursor_pointer()
                                .hover(move |style| style.bg(hover).text_color(ink))
                                .child(text)
                                .when(shows_focus, |more| {
                                    more.child(raised_ring(focus_ring(px(0.0), cx)))
                                });
                            let list: Vec<AnyElement> = day_events
                                .iter()
                                .map(|&index| chip_for(index, true, true, window, cx))
                                .collect();

                            Popover::new((self.id.clone(), format!("popover-{day}")), trigger)
                                .align(if column > 3 { Align::End } else { Align::Start })
                                .label(full.clone())
                                .width(px(280.0))
                                .child(
                                    div()
                                        .flex()
                                        .flex_col()
                                        .gap(tokens::SPACE_3)
                                        .child(
                                            div()
                                                .font_weight(FontWeight::SEMIBOLD)
                                                .child(full.clone()),
                                        )
                                        .child(
                                            div()
                                                .flex()
                                                .flex_col()
                                                .gap(tokens::SPACE_1)
                                                .children(list),
                                        ),
                                )
                        });

                        div()
                            .id((self.id.clone(), format!("cell-{day}")))
                            .role(Role::GridCell)
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .gap(px(2.0))
                            .min_h(size * 7.5)
                            .p(tokens::SPACE_1)
                            .when(column > 0, |cell| {
                                cell.border_l_1().border_color(colors.line)
                            })
                            .when(day.month != months_day, |cell| cell.bg(colors.surface))
                            .child(
                                div()
                                    .id((self.id.clone(), format!("day-{day}")))
                                    .role(Role::Button)
                                    .aria_label(format!("{full}{count_label}"))
                                    .track_focus(&handle.tab_stop(is_roving))
                                    .relative()
                                    .flex()
                                    .items_center()
                                    .justify_center()
                                    .self_start()
                                    .min_w(day_size)
                                    .h(day_size)
                                    .px(tokens::SPACE_1)
                                    .mb(px(2.0))
                                    .font_family(tokens::FONT_SANS)
                                    .font_features(tabular())
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_size(size - px(1.0))
                                    .text_color(if day.month != months_day {
                                        colors.ink_subtle
                                    } else {
                                        colors.ink
                                    })
                                    .cursor_pointer()
                                    .hover(|style| style.bg(colors.surface_hover))
                                    .on_click(move |_, window, cx| {
                                        if let Some(on_click) = &on_click {
                                            on_click(&day, window, cx);
                                        }
                                    })
                                    .on_key_down(move |event, window, cx| {
                                        let modifiers = event.keystroke.modifiers;
                                        let Some(arrow) =
                                            Arrow::parse(event.keystroke.key.as_str())
                                                .filter(|_| !modifiers.modified())
                                        else {
                                            return;
                                        };
                                        let next = day.add_days(month_step(arrow));

                                        if let Some(handle) = keys.get(&next) {
                                            handle.focus(window, cx);
                                            cx.stop_propagation();
                                        }
                                    })
                                    .child(day.day.to_string())
                                    .when(is_today, |button| {
                                        button.child(
                                            div()
                                                .absolute()
                                                .inset_0()
                                                .border_1()
                                                .border_color(colors.ink),
                                        )
                                    })
                                    .when(shows_focus, |button| {
                                        button.child(raised_ring(focus_ring(px(0.0), cx)))
                                    }),
                            )
                            .children(visible)
                            .children(more)
                            .into_any_element()
                    }))
            })
            .collect();

        div()
            .id(self.id.clone())
            .role(Role::Grid)
            .aria_label(
                self.label
                    .unwrap_or_else(|| cx.text(Text::ScheduleMonthLabel)),
            )
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(size)
            .line_height(px(20.0))
            .child(head)
            .children(rows)
    }
}
