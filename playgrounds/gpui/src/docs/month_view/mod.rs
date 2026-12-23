#[path = "../../../../examples/month_view/events_in_a_month.rs"]
mod events_in_a_month;
#[path = "../../../../examples/month_view/open_a_day_or_an_event.rs"]
mod open_a_day_or_an_event;
mod playground;
#[path = "../../../../examples/month_view/week_start_and_event_limit.rs"]
mod week_start_and_event_limit;

use super::schedule_rows::EVENT_ROWS;
use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "MonthView",
            note: "Made with MonthView::new(id).",
            rows: &[
                api("date", &["Date"], Some("the day of now"), "Any day of the month shown."),
                api("events", &["impl IntoIterator<Item = ScheduleEvent>"], None, "Timed events show their start. Multi-day events show on every day."),
                api("label", &["impl Into<SharedString>"], None, "Accessible name of the grid."),
                api("locale", &["Language"], Some("the app language"), "Language of weekdays and times."),
                api("max_events", &["usize"], Some("3"), "Events per day before \"+N more\"."),
                api("now", &["DateTime"], Some("UTC time"), "The day that counts as today."),
                api("on_day_click", &["Fn(&Date, &mut Window, &mut App)"], None, "Click on a day number."),
                api("on_select", &["Fn(&ScheduleEvent, &mut Window, &mut App)"], None, "Click on an event, in the cell or in the popover."),
                api("week_start", &["Weekday"], Some("Weekday::Sunday"), "First column."),
            ],
        },
        ApiPart {
            name: "ScheduleEvent",
            note: "Made with ScheduleEvent::new(id, title, start).",
            rows: EVENT_ROWS,
        },
    ],
    donts: &["Raise max_events to show everything. Use WeekView or Agenda for busy days.", "Make it the only view on a phone. The days are too small to read."],
    dos: &["Send on_day_click to a DayView of that day."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/month_view/events_in_a_month.rs"),
            text: "A day with more than three events shows \"+N more\", which opens the whole day.",
            title: "Events in a month",
            tsx: include_str!("../../../../examples/month_view/events_in_a_month.tsx"),
            view: |_, cx| stateless(events_in_a_month::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/month_view/open_a_day_or_an_event.rs"),
            text: "The day number and the event report different clicks.",
            title: "Open a day or an event",
            tsx: include_str!("../../../../examples/month_view/open_a_day_or_an_event.tsx"),
            view: open_a_day_or_an_event::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/month_view/week_start_and_event_limit.rs"),
            text: "Weeks start on Monday and each day lists two events.",
            title: "Week start and event limit",
            tsx: include_str!("../../../../examples/month_view/week_start_and_event_limit.tsx"),
            view: |_, cx| stateless(week_start_and_event_limit::example, cx),
        },
    ],
    instead: &[
        ("WeekView", "Hours of each day."),
        ("Agenda", "A list, for a phone."),
        ("Calendar", "Picking a date."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Reaches the day numbers as one stop, then the events and \"+N more\" of that day.",
        ),
        key(&["Left", "Right"], "Moves to the previous or next day."),
        key(&["Up", "Down"], "Moves to the same day of the previous or next week."),
        key(&["Enter", "Space"], "Presses the focused day, event or \"+N more\"."),
        key(&["Esc"], "Closes the popover of a day."),
    ],
    mouse: &[],
    name: "month_view",
    playground: Some(playground::view),
    summary: "A month of days as cells that share borders, each with its events.",
};
