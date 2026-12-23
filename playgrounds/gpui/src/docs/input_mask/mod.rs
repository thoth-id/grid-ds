#[path = "../../../../examples/input_mask/a_mask_of_the_app.rs"]
mod a_mask_of_the_app;
#[path = "../../../../examples/input_mask/a_one_off_mask.rs"]
mod a_one_off_mask;
#[path = "../../../../examples/input_mask/cpf_cnpj_and_cep.rs"]
mod cpf_cnpj_and_cep;
#[path = "../../../../examples/input_mask/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_mask/the_raw_value.rs"]
mod the_raw_value;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputMask",
            note: "Made with InputMask::new(id, &state, mask). mask is a pattern or a MaskDefinition. The app owns the Entity<InputState> and reads the raw value from value().",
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
            name: "MaskDefinition",
            note: "MaskDefinition::new(pattern), or one of the presets.",
            rows: &[
                api(
                    "cpf, cnpj, cep, phone",
                    &[],
                    None,
                    "The presets, with their placeholder and check.",
                ),
                api(
                    "placeholder",
                    &["impl Into<SharedString>"],
                    None,
                    "Shown while the field is empty.",
                ),
                api(
                    "sanitize",
                    &["Fn(&str, bool) -> String"],
                    None,
                    "Rewrites the text before it is masked.",
                ),
                api(
                    "tokens",
                    &["Tokens"],
                    None,
                    "Extra slot characters, such as H for a hex digit.",
                ),
                api(
                    "uppercase",
                    &["bool"],
                    Some("false"),
                    "Upper-cases every letter typed.",
                ),
                api(
                    "validate",
                    &["Fn(&str) -> Result<(), MaskMessage>"],
                    None,
                    "The check. Runs on blur and when the field is full.",
                ),
            ],
        },
    ],
    donts: &[
        "Put business rules in sanitize; use validate.",
    ],
    dos: &[
        "Store the raw value and format only for display.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_mask/cpf_cnpj_and_cep.rs"),
            text: "The presets set the mask, the placeholder and the check of the digits.",
            title: "CPF, CNPJ and CEP",
            tsx: include_str!("../../../../examples/input_mask/cpf_cnpj_and_cep.tsx"),
            view: cpf_cnpj_and_cep::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_mask/a_mask_of_the_app.rs"),
            text: "Define it once with a name, a placeholder and a check.",
            title: "A mask of the app",
            tsx: include_str!("../../../../examples/input_mask/a_mask_of_the_app.tsx"),
            view: a_mask_of_the_app::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_mask/a_one_off_mask.rs"),
            text: "Write the pattern in place: 0 is a digit, A a letter.",
            title: "A one-off mask",
            tsx: include_str!("../../../../examples/input_mask/a_one_off_mask.tsx"),
            view: a_one_off_mask::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_mask/the_raw_value.rs"),
            text: "The app keeps the characters without separators and formats them only to show.",
            title: "The raw value",
            tsx: include_str!("../../../../examples/input_mask/the_raw_value.tsx"),
            view: the_raw_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_mask/error_locked_and_disabled.rs"),
            text: "The error of the app wins. A locked field shows no validation error.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_mask/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
    ],
    instead: &[
        ("Input", "Free text, or the phone and email fields."),
        ("InputOTP", "A verification code, one cell per character."),
        ("InputDate", "A date picked from a calendar."),
    ],
    keyboard: &[
        key(&["Backspace"], "Over a separator: removes the character before it."),
        key(&["Delete"], "Before a separator: removes the character after it."),
    ],
    mouse: &[],
    name: "input_mask",
    playground: Some(playground::view),
    summary: "A text field that formats what is typed with a mask and can check it, such as a CPF, a CNPJ or a CEP.",
};
