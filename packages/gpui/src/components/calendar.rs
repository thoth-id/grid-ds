use super::icon::Icon;
use super::picker::Handler;
use crate::core::dates::{
    Date, Weekday, calendar_target, format_full, format_title, month_grid, weekday_short,
};
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{Fade, tabular};
use crate::strings::{ActiveStrings, Language, Strings};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    AnyElement, App, CursorStyle, ElementId, FocusHandle, FontWeight, InteractiveElement,
    IntoElement, ParentElement, Pixels, RenderOnce, Role, SharedString, StatefulInteractiveElement,
    Styled, Window, div, prelude::*, px, transparent_black,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type SelectHandler = Rc<dyn Fn(&Date, &mut Window, &mut App)>;

/// Returns the width of a day, and the height of the row of weekday names, for a density.
pub(crate) fn sizes(density: Density) -> (Pixels, Pixels) {
    match density {
        Density::Comfortable => (px(44.0), px(32.0)),
        Density::Default | Density::Compact => (px(36.0), px(28.0)),
    }
}

pub(crate) fn language(chosen: Option<Language>, cx: &App) -> Language {
    chosen.unwrap_or_else(|| cx.global::<Strings>().language())
}

/// How a day of a month view looks and answers.
pub(crate) struct Day {
    pub date: Date,
    pub disabled: bool,
    /// Draws the ring of keyboard focus.
    pub focused: bool,
    pub in_range: bool,
    pub language: Language,
    pub selected: bool,
    pub today: bool,
    pub outside: bool,
}

pub(crate) fn day_cell(
    id: impl Into<ElementId>,
    day: Day,
    on_click: Option<Handler>,
    on_hover: Option<Rc<dyn Fn(bool, &mut Window, &mut App)>>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let id: ElementId = id.into();
    let look =
        usize::from(day.selected) + 2 * usize::from(day.in_range) + 4 * usize::from(day.disabled);
    let fade = Fade::keyed(id.clone(), look, window, cx);
    let disabled_hover = on_hover.clone();
    let theme = cx.theme();
    let colors: &Colors = &theme.colors;
    let (cell, _) = sizes(theme.density);
    let size = theme.density.text_size() - px(1.0);
    let background = if day.selected {
        colors.primary
    } else if day.disabled {
        colors.surface
    } else if day.in_range {
        colors.surface_pressed
    } else {
        colors.bg
    };
    let text = if day.selected {
        colors.on_primary
    } else if day.disabled || day.outside {
        colors.ink_subtle
    } else {
        colors.ink
    };
    let hover = if day.selected {
        background
    } else if day.in_range {
        colors.line
    } else {
        colors.surface_hover
    };
    let ring = if day.selected {
        colors.on_primary
    } else {
        colors.focus
    };
    let inset = if day.selected { px(2.0) } else { px(0.0) };

    div()
        .id(id)
        .role(Role::Button)
        .aria_label(format_full(day.date, day.language))
        .aria_selected(day.selected)
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(cell)
        .bg(fade.color([background, hover, hover]))
        .text_color(text)
        .font_family(tokens::FONT_SANS)
        .font_features(tabular())
        .text_size(size)
        .line_height(size)
        .when(!day.disabled, |cell| {
            fade.track_with(cell, move |hovered, window, cx| {
                if let Some(on_hover) = &on_hover {
                    on_hover(hovered, window, cx);
                }
            })
            .cursor_pointer()
            .when_some(on_click, |cell, on_click| {
                cell.on_click(move |_, window, cx| on_click(window, cx))
            })
        })
        .when(day.disabled, |cell| {
            cell.cursor(CursorStyle::OperationNotAllowed).when_some(
                disabled_hover,
                |cell, on_hover| {
                    cell.on_hover(move |hovered, window, cx| on_hover(*hovered, window, cx))
                },
            )
        })
        .child(day.date.day.to_string())
        .when(day.today && !day.selected, |cell| {
            cell.child(
                div()
                    .absolute()
                    .bottom_0()
                    .left_0()
                    .right_0()
                    .h(px(2.0))
                    .bg(colors.ink),
            )
        })
        .when(day.focused, |cell| {
            cell.child(div().absolute().inset(inset).border_2().border_color(ring))
        })
        .a11y_disabled(day.disabled)
        .into_any_element()
}

/// Returns a square button of the head of a month view.
fn nav_button(
    id: impl Into<ElementId>,
    icon: IconName,
    label: SharedString,
    on_click: Handler,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let id: ElementId = id.into();
    let fade = Fade::new(id.clone(), window, cx);
    let colors = &cx.theme().colors;
    let side = cx.theme().density.control_height();

    fade.track(div().id(id))
        .role(Role::Button)
        .aria_label(label)
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(side)
        .text_color(colors.ink_muted)
        .cursor_pointer()
        .bg(fade.color([
            transparent_black(),
            colors.surface_hover,
            colors.surface_pressed,
        ]))
        .on_click(move |_, window, cx| on_click(window, cx))
        .child(Icon::new(icon))
        .into_any_element()
}

/// Returns the title of a month between its two buttons. A month with no button on a side keeps the
/// room, so that two months side by side line up.
pub(crate) fn month_head(
    id: &ElementId,
    month: Date,
    language: Language,
    previous: Option<Handler>,
    next: Option<Handler>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let (previous_label, next_label) =
        (cx.text(Text::CalendarPrevious), cx.text(Text::CalendarNext));
    let previous = previous.map(|handler| {
        nav_button(
            (id.clone(), "previous"),
            IconName::ArrowLeft,
            previous_label,
            handler,
            window,
            cx,
        )
    });
    let next = next.map(|handler| {
        nav_button(
            (id.clone(), "next"),
            IconName::ArrowRight,
            next_label,
            handler,
            window,
            cx,
        )
    });
    let theme = cx.theme();
    let side = theme.density.control_height();
    let spacer = || div().flex_none().size(side).into_any_element();
    let previous = previous.unwrap_or_else(spacer);
    let next = next.unwrap_or_else(spacer);

    div()
        .flex()
        .items_center()
        .justify_between()
        .border_b_1()
        .border_color(theme.colors.line)
        .text_size(theme.density.text_size())
        .child(previous)
        .child(
            div()
                .font_weight(FontWeight::SEMIBOLD)
                .child(format_title(month, language)),
        )
        .child(next)
        .into_any_element()
}

/// Returns the names of the days of the week, as one row of the grid.
pub(crate) fn weekday_names(week_start: Weekday, language: Language, cx: &App) -> Vec<AnyElement> {
    let theme = cx.theme();
    let (cell, height) = sizes(theme.density);

    (0..7)
        .map(|offset| {
            let weekday = Weekday::from_index(week_start.index() + offset);

            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .w(cell)
                .h(height)
                .bg(theme.colors.surface)
                .text_color(theme.colors.ink_muted)
                .text_size(theme.density.text_size() - px(2.0))
                .child(weekday_short(language, weekday))
                .into_any_element()
        })
        .collect()
}

/// Returns the frame of a grid of days: cells one pixel apart on the colour of the lines.
pub(crate) fn grid(cx: &App) -> gpui::Div {
    let (cell, _) = sizes(cx.theme().density);

    div()
        .flex()
        .flex_wrap()
        .gap(px(1.0))
        .w(cell * 7.0 + px(6.0))
        .bg(cx.theme().colors.line)
}

#[derive(Clone)]
struct State {
    focus: Date,
    seen: Option<Date>,
}

/// A month view on its own, for pages where the calendar is always visible. The arrow keys move
/// a day or a week, Page Up and Page Down a month, Home and End the week, Enter or Space picks.
#[derive(IntoElement)]
pub struct Calendar {
    id: ElementId,
    bordered: bool,
    grid_focus: Option<FocusHandle>,
    language: Option<Language>,
    max: Option<Date>,
    min: Option<Date>,
    on_value_change: Option<SelectHandler>,
    today: Option<Date>,
    value: Option<Date>,
    week_start: Weekday,
}

impl Calendar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            bordered: true,
            grid_focus: None,
            language: None,
            max: None,
            min: None,
            on_value_change: None,
            today: None,
            value: None,
            week_start: Weekday::default(),
        }
    }

    pub(crate) fn bordered(mut self, bordered: bool) -> Self {
        self.bordered = bordered;
        self
    }

    /// The handle that holds the focus of the grid, for a layer that moves focus into it.
    pub(crate) fn grid_focus(mut self, focus: &FocusHandle) -> Self {
        self.grid_focus = Some(focus.clone());
        self
    }

    /// Sets the language of the month and weekday names. Default: the language of the app texts.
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

    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Date, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the day marked as today. The standard library has no local date, so the app gives it;
    /// without it the UTC date is used.
    pub fn today(mut self, today: Date) -> Self {
        self.today = Some(today);
        self
    }

    pub fn value(mut self, value: Option<Date>) -> Self {
        self.value = value;
        self
    }

    /// Sets the first column. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }
}

impl RenderOnce for Calendar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let today = self.today.unwrap_or_else(Date::today_utc);
        let language = language(self.language, cx);
        let focus = match &self.grid_focus {
            Some(focus) => focus.clone(),
            None => window
                .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone(),
        };
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State {
            focus: self.value.unwrap_or(today),
            seen: self.value,
        });

        state.update(cx, |state, _| {
            if state.seen != self.value {
                state.seen = self.value;
                state.focus = self.value.unwrap_or(state.focus);
            }
        });

        let focus_date = state.read(cx).focus;
        let density = cx.theme().density;
        let colors = cx.theme().colors.clone();
        let shows_ring = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let (min, max, week_start) = (self.min, self.max, self.week_start);
        let blocked = move |date: Date| {
            min.is_some_and(|min| date < min) || max.is_some_and(|max| date > max)
        };
        let pick: Rc<dyn Fn(Date, &mut Window, &mut App)> = {
            let handler = self.on_value_change.clone();

            Rc::new(move |date, window, cx| {
                if blocked(date) {
                    return;
                }

                if let Some(handler) = &handler {
                    handler(&date, window, cx);
                }
            })
        };
        let step = |months: i32| {
            let state = state.clone();

            Rc::new(move |_: &mut Window, cx: &mut App| {
                state.update(cx, |state, cx| {
                    state.focus = state.focus.add_months(months);
                    cx.notify();
                });
            }) as Handler
        };
        let days = month_grid(focus_date, week_start)
            .into_iter()
            .map(|date| {
                let click = {
                    let (pick, state) = (pick.clone(), state.clone());

                    Rc::new(move |window: &mut Window, cx: &mut App| {
                        state.update(cx, |state, _| state.focus = date);
                        pick(date, window, cx);
                    }) as Handler
                };

                day_cell(
                    (self.id.clone(), format!("day-{date}")),
                    Day {
                        date,
                        disabled: blocked(date),
                        focused: shows_ring && date == focus_date,
                        in_range: false,
                        language,
                        outside: date.month != focus_date.month,
                        selected: self.value == Some(date),
                        today: date == today,
                    },
                    Some(click),
                    None,
                    window,
                    cx,
                )
            })
            .collect::<Vec<_>>();
        let key_state = state.clone();

        div()
            .id(self.id.clone())
            .role(Role::Grid)
            .aria_label(format_title(focus_date, language))
            .track_focus(&focus.tab_stop(true))
            .flex()
            .flex_col()
            .flex_none()
            .w(sizes(density).0 * 7.0 + px(6.0) + if self.bordered { px(2.0) } else { px(0.0) })
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .when(self.bordered, |calendar| {
                calendar.border_1().border_color(colors.line_strong)
            })
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();
                let current = key_state.read(cx).focus;

                match key {
                    "enter" | "space" => pick(current, window, cx),
                    _ => {
                        let Some(target) = calendar_target(key, current, week_start) else {
                            return;
                        };

                        key_state.update(cx, |state, cx| {
                            state.focus = target;
                            cx.notify();
                        });
                    }
                }

                cx.stop_propagation();
            })
            .child(month_head(
                &self.id,
                focus_date,
                language,
                Some(step(-1)),
                Some(step(1)),
                window,
                cx,
            ))
            .child(
                grid(cx)
                    .children(weekday_names(week_start, language, cx))
                    .children(days),
            )
    }
}
