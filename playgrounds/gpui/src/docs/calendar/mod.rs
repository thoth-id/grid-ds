#[path = "../../../../examples/calendar/limits.rs"]
mod limits;
#[path = "../../../../examples/calendar/locale_and_week_start.rs"]
mod locale_and_week_start;
#[path = "../../../../examples/calendar/pick_a_day.rs"]
mod pick_a_day;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Calendar",
            note: "Made with Calendar::new(id). The app keeps the day as a Date.",
            rows: &[
                api(
                    "locale",
                    &["Language"],
                    None,
                    "Language of the month and weekday names.",
                ),
                api(
                    "max",
                    &["Date"],
                    None,
                    "Last day that can be picked.",
                ),
                api(
                    "min",
                    &["Date"],
                    None,
                    "First day that can be picked.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&Date, &mut Window, &mut App)"],
                    None,
                    "Runs with the day picked.",
                ),
                api(
                    "today",
                    &["Date"],
                    None,
                    "The day marked as today. Defaults to the UTC date.",
                ),
                api(
                    "value",
                    &["Option<Date>"],
                    Some("None"),
                    "The picked day.",
                ),
                api(
                    "week_start",
                    &["Weekday"],
                    Some("Weekday::Sunday"),
                    "First column of the grid.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it inside a form field; use InputDate.",
    ],
    dos: &[
        "Use it on booking and scheduling screens.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/calendar/pick_a_day.rs"),
            text: "The value is a day with no time.",
            title: "Pick a day",
            tsx: include_str!("../../../../examples/calendar/pick_a_day.tsx"),
            view: pick_a_day::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/calendar/limits.rs"),
            text: "Days outside min and max cannot be picked.",
            title: "Limits",
            tsx: include_str!("../../../../examples/calendar/limits.tsx"),
            view: limits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/calendar/locale_and_week_start.rs"),
            text: "The locale sets the names of months and weekdays.",
            title: "Locale and week start",
            tsx: include_str!("../../../../examples/calendar/locale_and_week_start.tsx"),
            view: locale_and_week_start::example,
        },
    ],
    instead: &[
        ("InputDate", "A date inside a form."),
        ("InputDateRange", "A period, with presets."),
        ("MonthView", "A month of events."),
    ],
    keyboard: &[
        key(&["Left", "Right", "Up", "Down"], "Moves a day or a week."),
        key(&["PageUp", "PageDown"], "Moves a month."),
        key(&["Home", "End"], "Goes to the start or end of the week."),
        key(&["Enter", "Space"], "Picks the day."),
    ],
    mouse: &[],
    name: "calendar",
    playground: Some(playground::view),
    summary: "A month grid that is always visible.",
};
