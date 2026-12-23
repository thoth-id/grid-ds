#[path = "../../../../examples/input_otp/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_otp/length_groups_and_letters.rs"]
mod length_groups_and_letters;
#[path = "../../../../examples/input_otp/six_digits.rs"]
mod six_digits;
#[path = "../../../../examples/input_otp/when_the_code_is_complete.rs"]
mod when_the_code_is_complete;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputOtp",
            note: "Made with InputOtp::new(id, &state). The app owns the Entity<InputState>, reads the code from value() and subscribes to InputEvent::Complete.",
            rows: &[
                field_rows::DISABLED,
                field_rows::ERROR,
                api(
                    "group_size",
                    &["usize"],
                    None,
                    "Splits the cells with a dash: 3 gives 123-456.",
                ),
                field_rows::HINT,
                field_rows::LABEL,
                api(
                    "length",
                    &["usize"],
                    Some("6"),
                    "Number of cells.",
                ),
                field_rows::LOCKED,
                api(
                    "pattern",
                    &["OtpPattern"],
                    Some("OtpPattern::Numeric"),
                    "Numeric or Alphanumeric. Letters are upper-cased.",
                ),
                field_rows::REQUIRED,
                field_rows::SIZE,
            ],
        },
    ],
    donts: &[
        "Use it for passwords.",
    ],
    dos: &[
        "Submit automatically when the code is complete.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_otp/six_digits.rs"),
            text: "The default: six cells for numbers.",
            title: "Six digits",
            tsx: include_str!("../../../../examples/input_otp/six_digits.tsx"),
            view: six_digits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_otp/length_groups_and_letters.rs"),
            text: "Set the number of cells, split them with a dash or accept letters.",
            title: "Length, groups and letters",
            tsx: include_str!("../../../../examples/input_otp/length_groups_and_letters.tsx"),
            view: length_groups_and_letters::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_otp/when_the_code_is_complete.rs"),
            text: "Send the code as soon as the last cell is filled.",
            title: "When the code is complete",
            tsx: include_str!("../../../../examples/input_otp/when_the_code_is_complete.tsx"),
            view: when_the_code_is_complete::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_otp/error_locked_and_disabled.rs"),
            text: "A locked code keeps focus and ignores typing and paste.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_otp/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
    ],
    instead: &[
        ("Input", "A code of unknown length, or a password."),
        ("InputMask", "A number with a fixed pattern, such as a CPF."),
    ],
    keyboard: &[
        key(
            &["Backspace"],
            "Removes the character of the cell, or goes back and removes the one before.",
        ),
        key(&["Left", "Right"], "Moves between the cells, never past the first empty one."),
        key(&["Tab", "Shift+Tab"], "Leaves the field, which is one tab stop."),
        key(&["Ctrl+V", "Cmd+V"], "Pastes the code across the cells."),
    ],
    mouse: &[],
    name: "input_otp",
    playground: Some(playground::view),
    summary: "One square cell for each character of a verification code.",
};
