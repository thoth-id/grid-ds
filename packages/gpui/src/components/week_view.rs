use super::calendar::language;
use super::schedule_grid::{Col, GridOptions, ScheduleGrid, day_head, grid_options};
use crate::core::dates::Weekday;
use crate::core::schedule::{DateTime, format_day_long, week_of};
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, ElementId, IntoElement, RenderOnce, Window};

/// A time grid with one column per day. Events sit at their start and end time, overlapping ones
/// share the column side by side, all-day events get their own row, and the current time is a 1px
/// line. Hours outside the working hours are shaded.
///
/// Drag over empty slots to create an event, drag an event to move it and its bottom edge to
/// resize it; both snap to the slot, and Escape cancels. The app keeps the events: update them from
/// `on_event_change` and `on_create`. Mouse and pen drag after 5px.
///
/// The events are buttons, with one tab stop. Up and Down move between the events of a day, Left
/// and Right to the nearest one in the next day that has events, Enter or Space opens. Alt with
/// Up or Down moves the event by a slot, Alt with Left or Right to the previous or next day, and
/// Shift with Alt and Up or Down changes its end. Creating events is pointer only: offer a form or
/// a menu for it too.
#[derive(IntoElement)]
pub struct WeekView {
    id: ElementId,
    options: GridOptions,
    week_start: Weekday,
}

impl WeekView {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            options: GridOptions::default(),
            week_start: Weekday::default(),
        }
    }

    /// Sets the first column. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }

    grid_options!();
}

impl RenderOnce for WeekView {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let language = language(self.options.language, cx);
        let today = self.options.now.unwrap_or_else(DateTime::now_utc).date;
        let first = week_of(self.options.date.unwrap_or(today), self.week_start);
        let cols = (0..7)
            .map(|offset| {
                let date = first.add_days(offset);

                Col {
                    aria: format_day_long(date, language).into(),
                    date,
                    head: day_head(date, date == today, language, cx),
                    key: date.to_string().into(),
                    resource: None,
                }
            })
            .collect();
        let label = self
            .options
            .label
            .clone()
            .unwrap_or_else(|| cx.text(Text::ScheduleWeekLabel));

        ScheduleGrid {
            cols,
            id: self.id,
            label,
            options: self.options,
        }
    }
}
