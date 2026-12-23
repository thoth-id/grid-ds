#[path = "../../../../examples/week_view/a_week_of_appointments.rs"]
mod a_week_of_appointments;
#[path = "../../../../examples/week_view/custom_event_content.rs"]
mod custom_event_content;
#[path = "../../../../examples/week_view/move_and_create.rs"]
mod move_and_create;
mod playground;
#[path = "../../../../examples/week_view/work_hours_and_days.rs"]
mod work_hours_and_days;

use super::schedule_rows::{CHANGE_ROWS, EVENT_ROWS, GRID_ROWS};
use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "WeekView",
            note: "Made with WeekView::new(id).",
            rows: &[
                api("week_start", &["Weekday"], Some("Weekday::Sunday"), "First column."),
            ],
        },
        ApiPart {
            name: "Time grid",
            note: "The methods WeekView shares with DayView.",
            rows: GRID_ROWS,
        },
        ApiPart {
            name: "ScheduleEvent",
            note: "Made with ScheduleEvent::new(id, title, start).",
            rows: EVENT_ROWS,
        },
        ApiPart {
            name: "ScheduleChange",
            note: "What on_event_change and on_create receive.",
            rows: CHANGE_ROWS,
        },
    ],
    donts: &["Use colour for anything but the state of an event."],
    dos: &["Show the professional or room in location when one grid mixes several.", "Offer a form or menu to create events too. Dragging to create is pointer only."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/week_view/a_week_of_appointments.rs"),
            text: "Overlapping events share the column. All-day events get their own row.",
            title: "A week of appointments",
            tsx: include_str!("../../../../examples/week_view/a_week_of_appointments.tsx"),
            view: |_, cx| stateless(a_week_of_appointments::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/week_view/move_and_create.rs"),
            text: "Keep the events in your view, so a moved or created event stays.",
            title: "Move and create",
            tsx: include_str!("../../../../examples/week_view/move_and_create.tsx"),
            view: move_and_create::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/week_view/work_hours_and_days.rs"),
            text: "Hours and days outside work are shaded. Slots can be an hour.",
            title: "Work hours and days",
            tsx: include_str!("../../../../examples/week_view/work_hours_and_days.tsx"),
            view: |_, cx| stateless(work_hours_and_days::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/week_view/custom_event_content.rs"),
            text: "render_event replaces what a block shows. The name for screen readers stays.",
            title: "Custom event content",
            tsx: include_str!("../../../../examples/week_view/custom_event_content.tsx"),
            view: |_, cx| stateless(custom_event_content::example, cx),
        },
    ],
    instead: &[
        ("DayView", "One day with a column per professional or room."),
        ("MonthView", "A whole month."),
        ("Agenda", "A list, for a phone."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters the grid. The events are one tab stop."),
        key(&["Up", "Down"], "Moves between the events of a day or column."),
        key(&["Left", "Right"], "Moves to the nearest event in the next column that has events."),
        key(&["Enter", "Space"], "Opens the focused event."),
        key(&["Alt+Up", "Alt+Down"], "Moves the event by one slot."),
        key(&["Alt+Left", "Alt+Right"], "Moves the event to the previous or next column."),
        key(&["Shift+Alt+Up", "Shift+Alt+Down"], "Changes the end of the event by one slot."),
        key(&["Esc"], "Cancels a drag."),
    ],
    mouse: &[
        mouse(
            &["Drag"],
            "an event",
            "Moves it to another time or day. None of these work with read_only.",
        ),
        mouse(&["Drag"], "its bottom edge", "Changes when it ends."),
        mouse(&["Drag"], "over empty time", "Asks to create an event with on_create."),
        mouse(&["Click"], "empty time", "Runs on_slot_click with that time."),
    ],
    name: "week_view",
    playground: Some(playground::view),
    summary: "A time grid with one column per day.",
};
