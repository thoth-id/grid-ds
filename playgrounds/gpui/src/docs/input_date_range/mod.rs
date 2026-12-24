#[path = "../../../../examples/input_date_range/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_date_range/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_date_range/limits.rs"]
mod limits;
#[path = "../../../../examples/input_date_range/pick_a_period.rs"]
mod pick_a_period;
#[path = "../../../../examples/input_date_range/your_own_presets.rs"]
mod your_own_presets;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputDateRange",
            note: "Made with InputDateRange::new(id). The app keeps the value as a DateRange. A narrow window shows one month.",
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
                    "Language of the dates and of the month and weekday names.",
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
                    &["Fn(&Option<DateRange>, &mut Window, &mut App)"],
                    None,
                    "Runs with the period, or None when cleared.",
                ),
                field_rows::OPEN,
                field_rows::PLACEHOLDER,
                field_rows::PREFIX,
                api(
                    "presets",
                    &["IntoIterator<Item = DateRangePreset>"],
                    None,
                    "Replaces the default ranges beside the months.",
                ),
                field_rows::REQUIRED,
                api(
                    "show_presets",
                    &["bool"],
                    Some("true"),
                    "false hides the column of presets.",
                ),
                field_rows::SIZE,
                field_rows::SUFFIX,
                api(
                    "today",
                    &["Date"],
                    None,
                    "The day marked as today and the end of the default presets. Defaults to the UTC date.",
                ),
                api(
                    "value",
                    &["Option<DateRange>"],
                    Some("None"),
                    "The picked period.",
                ),
                api(
                    "week_start",
                    &["Weekday"],
                    Some("Weekday::Sunday"),
                    "First column of the months.",
                ),
            ],
        },
        ApiPart {
            name: "DateRangePreset",
            note: "An item of presets.",
            rows: &[
                api(
                    "new",
                    &["impl Into<SharedString>", "DateRange"],
                    None,
                    "The text of the preset and its period.",
                ),
            ],
        },
        ApiPart {
            name: "DateRange",
            note: "The value of the field. DateRange::between(a, b) orders two days.",
            rows: &[
                api(
                    "end",
                    &["Date"],
                    None,
                    "Last day.",
                ),
                api(
                    "start",
                    &["Date"],
                    None,
                    "First day.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for a single date; use InputDate.",
    ],
    dos: &[
        "Offer presets that match how the product reports.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date_range/pick_a_period.rs"),
            text: "The first click sets one end and the second the other.",
            title: "Pick a period",
            tsx: include_str!("../../../../examples/input_date_range/pick_a_period.tsx"),
            view: pick_a_period::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date_range/your_own_presets.rs"),
            text: "Offer the periods the product reports, or hide the column.",
            title: "Your own presets",
            tsx: include_str!("../../../../examples/input_date_range/your_own_presets.tsx"),
            view: your_own_presets::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date_range/limits.rs"),
            text: "Days outside min and max cannot be picked.",
            title: "Limits",
            tsx: include_str!("../../../../examples/input_date_range/limits.tsx"),
            view: limits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date_range/controlled_value.rs"),
            text: "The app keeps the period and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_date_range/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_date_range/error_locked_and_disabled.rs"),
            text: "A locked field never opens. A disabled one is not submitted.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_date_range/error_locked_and_disabled.tsx"),
            view: |_, cx| stateless(error_locked_and_disabled::example, cx),
        },
    ],
    instead: &[
        ("InputDate", "A single day."),
        ("Calendar", "A month that is always visible."),
        ("InputTime", "A time of day."),
    ],
    keyboard: &[
        key(&["Enter", "Space", "Down"], "On the field: opens the calendars."),
        key(&["Delete", "Backspace"], "On the field: clears the period."),
        key(&["Left", "Right", "Up", "Down"], "Moves a day or a week."),
        key(&["PageUp", "PageDown"], "Moves a month."),
        key(&["Home", "End"], "Goes to the start or end of the week."),
        key(&["Enter", "Space"], "Picks the first day, then the second."),
        key(&["Tab"], "Goes from the days to the presets, then closes the calendars."),
        key(&["Enter", "Space"], "On a preset: picks it."),
        key(&["Esc"], "Closes the calendars."),
    ],
    mouse: &[],
    name: "input_date_range",
    playground: Some(playground::view),
    summary: "A field for a start and an end day, with two months and a column of presets.",
};
