#[path = "../../../../examples/field/label_hint_and_error.rs"]
mod label_hint_and_error;
#[path = "../../../../examples/field/without_a_visible_label.rs"]
mod without_a_visible_label;
#[path = "../../../../examples/field/your_own_control_in_a_form.rs"]
mod your_own_control_in_a_form;
mod playground;

use super::{ApiPart, Doc, Example, api};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Field",
            note: "Made with Field::new(), around a control of your own. The form controls build one for themselves.",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "The control.",
                ),
                api(
                    "error",
                    &["impl Into<SharedString>"],
                    None,
                    "Replaces the hint, in the danger colour. It does not change the control.",
                ),
                api(
                    "hint",
                    &["impl Into<SharedString>"],
                    None,
                    "Help text under the control.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Label above the control.",
                ),
                api(
                    "target",
                    &["&FocusHandle"],
                    None,
                    "The control that takes focus when the label is clicked.",
                ),
            ],
        },
    ],
    donts: &[
        "Put a second label around a field that already has one.",
    ],
    dos: &[
        "Write an error that says what to do.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/field/label_hint_and_error.rs"),
            text: "The error takes the place of the hint.",
            title: "Label, hint and error",
            tsx: include_str!("../../../../examples/field/label_hint_and_error.tsx"),
            view: label_hint_and_error::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/field/without_a_visible_label.rs"),
            text: "Give the control an accessible name.",
            title: "Without a visible label",
            tsx: include_str!("../../../../examples/field/without_a_visible_label.tsx"),
            view: without_a_visible_label::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/field/your_own_control_in_a_form.rs"),
            text: "Bind it to a form and show its error under it.",
            title: "Your own control in a form",
            tsx: include_str!("../../../../examples/field/your_own_control_in_a_form.tsx"),
            view: your_own_control_in_a_form::example,
        },
    ],
    instead: &[
        ("Form", "Rules, errors and submit for a whole form."),
        ("Input", "A text field, which draws these texts itself."),
    ],
    keyboard: &[
    ],
    mouse: &[],
    name: "field",
    playground: Some(playground::view),
    summary: "The label, hint and error around a control.",
};
