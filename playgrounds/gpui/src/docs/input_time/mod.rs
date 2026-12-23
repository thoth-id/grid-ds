#[path = "../../../../examples/input_time/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_time/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_time/pick_a_time.rs"]
mod pick_a_time;
#[path = "../../../../examples/input_time/step_and_limits.rs"]
mod step_and_limits;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputTime",
            note: "Made with InputTime::new(id). The app keeps the value as a Time.",
            rows: &[
                field_rows::ARIA_LABEL,
                field_rows::DEFAULT_OPEN,
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HANDLE,
                field_rows::HINT,
                field_rows::LABEL,
                field_rows::LOCKED,
                api(
                    "max",
                    &["Time"],
                    None,
                    "Later options are off.",
                ),
                api(
                    "min",
                    &["Time"],
                    None,
                    "Earlier options are off.",
                ),
                field_rows::ON_CLOSE,
                field_rows::ON_OPEN,
                api(
                    "on_value_change",
                    &["Fn(&Option<Time>, &mut Window, &mut App)"],
                    None,
                    "Runs with the time, or None when cleared.",
                ),
                field_rows::OPEN,
                field_rows::PLACEHOLDER,
                field_rows::PREFIX,
                field_rows::REQUIRED,
                field_rows::SIZE,
                api(
                    "step",
                    &["u8"],
                    Some("15"),
                    "Minutes between the options of the minute column.",
                ),
                field_rows::SUFFIX,
                api(
                    "value",
                    &["Option<Time>"],
                    Some("None"),
                    "The picked time.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for durations; use InputNumber with a suffix.",
    ],
    dos: &[
        "Use a step that matches what the product accepts.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_time/pick_a_time.rs"),
            text: "The value is an hour and a minute, with no date.",
            title: "Pick a time",
            tsx: include_str!("../../../../examples/input_time/pick_a_time.tsx"),
            view: pick_a_time::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_time/step_and_limits.rs"),
            text: "Offer only the minutes and hours the product accepts.",
            title: "Step and limits",
            tsx: include_str!("../../../../examples/input_time/step_and_limits.tsx"),
            view: step_and_limits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_time/controlled_value.rs"),
            text: "The app keeps the value and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_time/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_time/error_locked_and_disabled.rs"),
            text: "A locked field never opens. A disabled one is not submitted.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_time/error_locked_and_disabled.tsx"),
            view: |_, cx| stateless(error_locked_and_disabled::example, cx),
        },
    ],
    instead: &[
        ("InputDate", "A day."),
        ("InputDateRange", "A period of days."),
        ("InputNumber", "A duration."),
    ],
    keyboard: &[
        key(&["Enter", "Space", "Down"], "On the field: opens the panel."),
        key(&["Delete", "Backspace"], "On the field: clears the time."),
        key(&["Up", "Down"], "In a column: moves to the previous or next time."),
        key(
            &["Tab", "Shift+Tab"],
            "Moves to the other column. Past the last one, closes the panel.",
        ),
        key(&["Enter", "Space"], "Picks. An hour keeps the panel open, a minute closes it."),
        key(&["Esc"], "Closes the panel."),
    ],
    mouse: &[],
    name: "input_time",
    playground: Some(playground::view),
    summary: "A 24-hour time field that opens two columns, hours and minutes.",
};
