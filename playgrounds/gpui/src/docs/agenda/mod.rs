#[path = "../../../../examples/agenda/a_range_in_pages.rs"]
mod a_range_in_pages;
#[path = "../../../../examples/agenda/events_by_day.rs"]
mod events_by_day;
mod playground;
#[path = "../../../../examples/agenda/select_an_event.rs"]
mod select_an_event;

use super::schedule_rows::EVENT_ROWS;
use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Agenda",
            note: "Made with Agenda::new(id). It has no now: it does not mark today.",
            rows: &[
                api("date", &["Date"], None, "Only lists events from this day on."),
                api("days", &["u32"], None, "With date, only lists this many days."),
                api("events", &["impl IntoIterator<Item = ScheduleEvent>"], None, "What the list shows, grouped by day."),
                api("label", &["impl Into<SharedString>"], Some("\"Agenda\""), "Accessible name of the list."),
                api("locale", &["Language"], Some("the app language"), "Language of dates and times."),
                api("on_load_more", &["Fn(&mut Window, &mut App)"], None, "Runs on Load more, to load more from a server."),
                api("on_select", &["Fn(&ScheduleEvent, &mut Window, &mut App)"], None, "Turns the rows into buttons."),
                api("page_size", &["usize"], Some("8"), "Events shown first and added by each Load more."),
                api("resources", &["impl IntoIterator<Item = ScheduleResource>"], None, "Names for resource_id, shown under the title."),
            ],
        },
        ApiPart {
            name: "ScheduleEvent",
            note: "Made with ScheduleEvent::new(id, title, start).",
            rows: EVENT_ROWS,
        },
        ApiPart {
            name: "ScheduleResource",
            note: "Made with ScheduleResource::new(id, name). Agenda shows the name only.",
            rows: &[
                api("sub", &["impl Into<SharedString>"], None, "Used by DayView, not by Agenda."),
            ],
        },
    ],
    donts: &["Hide the status. It is the reason for the badge."],
    dos: &["Use it as the phone version of WeekView.", "Give the status a word when neutral, warning or danger is not enough."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/agenda/events_by_day.rs"),
            text: "Each row has the time, title, place and a badge with the state. Days without events are skipped.",
            title: "Events by day",
            tsx: include_str!("../../../../examples/agenda/events_by_day.tsx"),
            view: |_, cx| stateless(events_by_day::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/agenda/select_an_event.rs"),
            text: "With on_select every row is a button.",
            title: "Select an event",
            tsx: include_str!("../../../../examples/agenda/select_an_event.tsx"),
            view: select_an_event::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/agenda/a_range_in_pages.rs"),
            text: "date and days limit the range. page_size sets how many show before Load more.",
            title: "A range in pages",
            tsx: include_str!("../../../../examples/agenda/a_range_in_pages.tsx"),
            view: a_range_in_pages::example,
        },
    ],
    instead: &[
        ("WeekView", "Times as blocks on a grid."),
        ("MonthView", "A whole month."),
        ("Timeline", "What already happened."),
        ("List", "Rows that are not dated events."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next row, when rows are buttons, and to Load more."),
        key(&["Enter", "Space"], "Presses the focused row or Load more."),
    ],
    mouse: &[],
    name: "agenda",
    playground: Some(playground::view),
    summary: "A list of events grouped by day.",
};
