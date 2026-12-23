#[path = "../../../../examples/input_date/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_date/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_date/limits.rs"]
mod limits;
#[path = "../../../../examples/input_date/locale_and_week_start.rs"]
mod locale_and_week_start;
#[path = "../../../../examples/input_date/pick_a_date.rs"]
mod pick_a_date;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputDate",
            note: "Made with InputDate::new(id). The app keeps the value as a Date.",
            rows: &[
                field_rows::ARIA_LABEL,
                field_rows::DEFAULT_OPEN,
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HANDLE,
                field_rows::HINT,
                field_rows::LABEL,
                api(
                    "locale",
                    &["Language"],
                    None,
                    "Language of the date and of the month and weekday names.",
                ),
                field_rows::LOCKED,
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
                field_rows::ON_CLOSE,
                field_rows::ON_OPEN,
                api(
                    "on_value_change",
                    &["Fn(&Option<Date>, &mut Window, &mut App)"],
                    None,
                    "Runs with the date, or None when cleared.",
                ),
                field_rows::OPEN,
                field_rows::PLACEHOLDER,
                field_rows::PREFIX,
                field_rows::REQUIRED,
                field_rows::SIZE,
                field_rows::SUFFIX,
                api(
                    "today",
                    &["Date"],
                    None,
                    "The day marked as today.",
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
        "Use it for birth dates far in the past.",
    ],
    dos: &[
        "Set the locale from the language of the product.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date/pick_a_date.rs"),
            text: "The value is a day with no time.",
            title: "Pick a date",
            tsx: include_str!("../../../../examples/input_date/pick_a_date.tsx"),
            view: pick_a_date::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date/limits.rs"),
            text: "Days outside min and max cannot be picked.",
            title: "Limits",
            tsx: include_str!("../../../../examples/input_date/limits.tsx"),
            view: limits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date/locale_and_week_start.rs"),
            text: "The locale sets the date format and the names of months and weekdays.",
            title: "Locale and week start",
            tsx: include_str!("../../../../examples/input_date/locale_and_week_start.tsx"),
            view: locale_and_week_start::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date/controlled_value.rs"),
            text: "The app keeps the value and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_date/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date/error_locked_and_disabled.rs"),
            text: "A locked field never opens. A disabled one is not submitted.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_date/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputDateRange", "A period, with presets."),
        ("Calendar", "A month that is always visible."),
        ("InputTime", "A time of day."),
    ],
    keyboard: &[
        key(&["Enter", "Space", "Down"], "On the field: opens the calendar."),
        key(&["Delete", "Backspace"], "On the field: clears the date."),
        key(&["Left", "Right", "Up", "Down"], "Moves a day or a week."),
        key(&["PageUp", "PageDown"], "Moves a month."),
        key(&["Home", "End"], "Goes to the start or end of the week."),
        key(&["Enter", "Space"], "Picks the day."),
        key(&["Esc"], "Closes the calendar."),
    ],
    mouse: &[],
    name: "input_date",
    playground: Some(playground::view),
    summary: "A date field that opens a month grid.",
};
