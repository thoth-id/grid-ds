#[path = "../../../../examples/day_view/hours_and_slots.rs"]
mod hours_and_slots;
#[path = "../../../../examples/day_view/move_and_create.rs"]
mod move_and_create;
mod playground;
#[path = "../../../../examples/day_view/professionals.rs"]
mod professionals;

use super::schedule_rows::{CHANGE_ROWS, EVENT_ROWS, GRID_ROWS};
use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "DayView",
            note: "Made with DayView::new(id).",
            rows: &[
                api("resources", &["impl IntoIterator<Item = ScheduleResource>"], None, "One column per resource. Without it, one column."),
            ],
        },
        ApiPart {
            name: "Time grid",
            note: "The methods DayView shares with WeekView.",
            rows: GRID_ROWS,
        },
        ApiPart {
            name: "ScheduleEvent",
            note: "Made with ScheduleEvent::new(id, title, start).",
            rows: EVENT_ROWS,
        },
        ApiPart {
            name: "ScheduleResource",
            note: "Made with ScheduleResource::new(id, name).",
            rows: &[
                api("sub", &["impl Into<SharedString>"], None, "Second line in DayView, such as a specialty."),
            ],
        },
        ApiPart {
            name: "ScheduleChange",
            note: "What on_event_change and on_create receive.",
            rows: CHANGE_ROWS,
        },
    ],
    donts: &["Put more than about five resources in one view on a phone.", "Use colour for anything but the state of an event."],
    dos: &["Use sub to tell resources apart, such as a specialty.", "Offer a form or menu to create events too. Dragging to create is pointer only."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/day_view/professionals.rs"),
            text: "One column per resource. Each event shows in the column of its resource_id.",
            title: "Professionals",
            tsx: include_str!("../../../../examples/day_view/professionals.tsx"),
            view: |_, cx| stateless(professionals::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/day_view/move_and_create.rs"),
            text: "Keep the events in your view, so a moved or created event stays.",
            title: "Move and create",
            tsx: include_str!("../../../../examples/day_view/move_and_create.tsx"),
            view: move_and_create::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/day_view/hours_and_slots.rs"),
            text: "Fifteen minute slots, shaded hours outside work and no dragging.",
            title: "Hours and slots",
            tsx: include_str!("../../../../examples/day_view/hours_and_slots.tsx"),
            view: |_, cx| stateless(hours_and_slots::example, cx),
        },
    ],
    instead: &[
        ("WeekView", "Seven days side by side."),
        ("Agenda", "A list, for a phone."),
        ("Timeline", "What happened, in order."),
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
            "Moves it to another time or column. None of these work with read_only.",
        ),
        mouse(&["Drag"], "its bottom edge", "Changes when it ends."),
        mouse(&["Drag"], "over empty time", "Asks to create an event with on_create."),
        mouse(&["Click"], "empty time", "Runs on_slot_click with that time."),
    ],
    name: "day_view",
    playground: Some(playground::view),
    summary: "The time grid of one day, with one column per professional, room or chair.",
};
