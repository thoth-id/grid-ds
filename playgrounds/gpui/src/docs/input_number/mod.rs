#[path = "../../../../examples/input_number/a_quantity.rs"]
mod a_quantity;
#[path = "../../../../examples/input_number/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_number/money_in_another_locale.rs"]
mod money_in_another_locale;
mod playground;
#[path = "../../../../examples/input_number/sizes.rs"]
mod sizes;
#[path = "../../../../examples/input_number/units.rs"]
mod units;

use super::{ApiPart, Doc, Example, api, field_rows, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputNumber",
            note: "Made with InputNumber::new(id, &state). Read the value with InputState::number(), which is None while the field is empty.",
            rows: &[
                field_rows::ARIA_LABEL,
                api(
                    "decrease_label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the minus button.",
                ),
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HINT,
                api(
                    "increase_label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the plus button.",
                ),
                field_rows::LABEL,
                api(
                    "locale",
                    &["Language"],
                    None,
                    "Separators to write and read the number. Defaults to the language of the app.",
                ),
                field_rows::LOCKED,
                api(
                    "max",
                    &["f64"],
                    None,
                    "Highest value.",
                ),
                api(
                    "min",
                    &["f64"],
                    None,
                    "Lowest value.",
                ),
                field_rows::PLACEHOLDER,
                api(
                    "precision",
                    &["usize"],
                    None,
                    "Fixed decimal places. Defaults to the decimals of the step.",
                ),
                field_rows::PREFIX,
                field_rows::REQUIRED,
                field_rows::SIZE,
                api(
                    "step",
                    &["f64"],
                    Some("1.0"),
                    "How much the buttons and arrow keys move the value.",
                ),
                field_rows::SUFFIX,
            ],
        },
        ApiPart {
            name: "InputState",
            note: "The value of the field.",
            rows: &[
                api(
                    "number",
                    &[],
                    None,
                    "The number, or None while the field is empty.",
                ),
                api(
                    "set_number",
                    &["Option<f64>", "&mut Window", "&mut Context<InputState>"],
                    None,
                    "Sets it without sending InputEvent::Change.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for codes or phone numbers.",
    ],
    dos: &[
        "Set min and max whenever the real limit is known.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_number/a_quantity.rs"),
            text: "Set min and max whenever the real limit is known.",
            title: "A quantity",
            tsx: include_str!("../../../../examples/input_number/a_quantity.tsx"),
            view: a_quantity::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_number/money_in_another_locale.rs"),
            text: "The locale formats the value and reads what people type.",
            title: "Money in another locale",
            tsx: include_str!("../../../../examples/input_number/money_in_another_locale.tsx"),
            view: money_in_another_locale::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_number/units.rs"),
            text: "A suffix names the unit of the value.",
            title: "Units",
            tsx: include_str!("../../../../examples/input_number/units.tsx"),
            view: units::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_number/error_locked_and_disabled.rs"),
            text: "A locked field ignores typing, steps and keys, but keeps focus.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_number/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_number/sizes.rs"),
            text: "Leave size out to follow the density.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/input_number/sizes.tsx"),
            view: sizes::example,
        },
    ],
    instead: &[
        ("InputSlider", "An approximate number."),
        ("Input", "Codes and phone numbers, which are text."),
        ("InputMask", "A fixed pattern, such as CEP."),
    ],
    keyboard: &[
        key(&["Up", "Down"], "Steps the value up or down."),
        key(&["PageUp", "PageDown"], "Steps by ten."),
        key(&["Home", "End"], "Jumps to min or max."),
        key(&["Tab"], "Leaves the field. The buttons are not tab stops."),
    ],
    mouse: &[
        mouse(&["Hold"], "a step button", "Keeps stepping until you let go."),
    ],
    name: "input_number",
    playground: Some(playground::view),
    summary: "A number field with joined minus and plus buttons.",
};
