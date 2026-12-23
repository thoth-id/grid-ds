#[path = "../../../../examples/input/errors_and_required.rs"]
mod errors_and_required;
#[path = "../../../../examples/input/label_and_hint.rs"]
mod label_and_hint;
#[path = "../../../../examples/input/locked_and_disabled.rs"]
mod locked_and_disabled;
mod playground;
#[path = "../../../../examples/input/prefix_and_suffix.rs"]
mod prefix_and_suffix;
#[path = "../../../../examples/input/sizes.rs"]
mod sizes;
#[path = "../../../../examples/input/variations.rs"]
mod variations;

use super::{ApiPart, Doc, Example, api, field_rows, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Input",
            note: "Made with Input::new(id, &state). The app owns the InputState and reads value() from it.",
            rows: &[
                field_rows::ARIA_LABEL,
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HINT,
                field_rows::LABEL,
                field_rows::LOCKED,
                field_rows::PLACEHOLDER,
                field_rows::PREFIX,
                field_rows::REQUIRED,
                field_rows::SIZE,
                field_rows::SUFFIX,
            ],
        },
        ApiPart {
            name: "InputState",
            note: "Created with InputState::new, or InputState::multi_line for a text area.",
            rows: &[
                api(
                    "with_value",
                    &["impl Into<SharedString>", "&mut Window", "&mut Context<InputState>"],
                    None,
                    "Starts with a value.",
                ),
                api(
                    "set_value",
                    &["impl Into<SharedString>", "&mut Window", "&mut Context<InputState>"],
                    None,
                    "Replaces the text without sending InputEvent::Change.",
                ),
                api(
                    "value",
                    &[],
                    None,
                    "The text the app uses.",
                ),
                api("text", &[], None, "What the field shows, with the separators of a mask."),
                api(
                    "number",
                    &[],
                    None,
                    "The value of an InputNumber, or None while it is empty.",
                ),
                api(
                    "set_number",
                    &["Option<f64>", "&mut Window", "&mut Context<InputState>"],
                    None,
                    "Sets the number of an InputNumber without sending InputEvent::Change.",
                ),
                api("is_focused", &["&Window"], None, "Whether the field has focus."),
                api("is_touched", &[], None, "Whether the field has lost focus at least once."),
                api(
                    "focus",
                    &["&mut Window", "&mut Context<InputState>"],
                    None,
                    "Moves focus to the field.",
                ),
            ],
        },
        ApiPart {
            name: "InputEmail",
            note: "Takes the Input methods. InputPassword, InputSearch, InputTextArea and InputUrl do too; InputTextArea has no prefix or suffix.",
            rows: &[
                api(
                    "multiple",
                    &["bool"],
                    Some("false"),
                    "Accepts a list of addresses separated by commas.",
                ),
            ],
        },
        ApiPart {
            name: "InputTel",
            note: "Takes the Input methods except prefix and suffix. The value is the digits only.",
            rows: &[
                api(
                    "mask",
                    &["impl Into<MaskDefinition>"],
                    Some("phone"),
                    "Replaces the Brazilian phone mask.",
                ),
                api(
                    "show_country_code",
                    &["bool"],
                    Some("false"),
                    "Shows +55 as a fixed prefix.",
                ),
            ],
        },
    ],
    donts: &[
        "Use the placeholder as the label.",
        "Show a fixed value as disabled: use locked.",
    ],
    dos: &[
        "Write errors that say what to do.",
        "Put an action next to the field with Group.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/label_and_hint.rs"),
            text: "A label names the field. The hint explains what the value is for.",
            title: "Label and hint",
            tsx: include_str!("../../../../examples/input/label_and_hint.tsx"),
            view: label_and_hint::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/variations.rs"),
            text: "Email, password, search and text area add their own keyboard, button or check.",
            title: "Variations",
            tsx: include_str!("../../../../examples/input/variations.tsx"),
            view: variations::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/prefix_and_suffix.rs"),
            text: "Joins a unit, a currency or a protocol to the box.",
            title: "Prefix and suffix",
            tsx: include_str!("../../../../examples/input/prefix_and_suffix.tsx"),
            view: prefix_and_suffix::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/errors_and_required.rs"),
            text: "Write an error that says what to do. It replaces the hint.",
            title: "Errors and required",
            tsx: include_str!("../../../../examples/input/errors_and_required.tsx"),
            view: errors_and_required::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/locked_and_disabled.rs"),
            text: "A locked field keeps focus and can be copied. A disabled field cannot.",
            title: "Locked and disabled",
            tsx: include_str!("../../../../examples/input/locked_and_disabled.tsx"),
            view: locked_and_disabled::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input/sizes.rs"),
            text: "Leave size out to follow the density. Set it only to match a neighbour.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/input/sizes.tsx"),
            view: sizes::example,
        },
    ],
    instead: &[
        ("InputNumber", "Quantities and money, with steps."),
        ("InputMask", "A fixed pattern, such as CPF, CNPJ or CEP."),
        ("CodeEditor", "Code or config text."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves focus to and from the field."),
        key(&["Esc"], "InputSearch: clears the text."),
        key(&["Enter"], "Sends InputEvent::Enter from a single line field."),
    ],
    mouse: &[
        mouse(&["Drag"], "the bottom corner", "Changes the height of InputTextArea."),
    ],
    name: "input",
    playground: Some(playground::view),
    summary: "A text field with label, hint and error built in. Every other kind of field is a variation, such as InputEmail.",
};
