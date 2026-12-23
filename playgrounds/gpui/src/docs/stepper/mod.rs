#[path = "../../../../examples/stepper/a_failed_step.rs"]
mod a_failed_step;
#[path = "../../../../examples/stepper/a_wizard.rs"]
mod a_wizard;
mod playground;
#[path = "../../../../examples/stepper/vertical.rs"]
mod vertical;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Stepper",
            note: "Made with Stepper::new(id). The app owns the current step.",
            rows: &[
                api(
                    "current",
                    &["usize"],
                    Some("0"),
                    "Index of the current step. Earlier steps are complete.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the list for screen readers.",
                ),
                api(
                    "on_step_click",
                    &["Fn(usize, &mut Window, &mut App)"],
                    None,
                    "Makes completed steps clickable and gets the index.",
                ),
                api(
                    "orientation",
                    &["Axis"],
                    Some("Axis::Horizontal"),
                    "Direction of the steps.",
                ),
                api(
                    "steps",
                    &["impl IntoIterator<Item = StepperStep>"],
                    None,
                    "Adds the steps, in order.",
                ),
            ],
        },
        ApiPart {
            name: "StepperStep",
            note: "Made with StepperStep::new(label).",
            rows: &[
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "A short line under the name.",
                ),
                api("error", &["bool"], Some("false"), "Marks the step as failed."),
            ],
        },
    ],
    donts: &[
        "Use it to move between unrelated pages.",
        "Let people skip ahead of the current step.",
    ],
    dos: &[
        "Keep the content and the Back and Next buttons next to it.",
        "Name the list with label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/stepper/a_wizard.rs"),
            text: "With on_step_click a completed step is a button that goes back to it.",
            title: "A wizard",
            tsx: include_str!("../../../../examples/stepper/a_wizard.tsx"),
            view: a_wizard::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/stepper/vertical.rs"),
            text: "One step per row, for a side column or a longer description.",
            title: "Vertical",
            tsx: include_str!("../../../../examples/stepper/vertical.tsx"),
            view: |_, cx| stateless(vertical::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/stepper/a_failed_step.rs"),
            text: "The mark and the label of a failed step are in the danger colour.",
            title: "A failed step",
            tsx: include_str!("../../../../examples/stepper/a_failed_step.tsx"),
            view: |_, cx| stateless(a_failed_step::example, cx),
        },
    ],
    instead: &[
        ("Tabs", "Sections that can be opened in any order."),
        ("Progress", "How much of one task is done."),
        ("Timeline", "Events that already happened."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Moves between the completed steps, when they are clickable.",
        ),
        key(&["Enter", "Space"], "Goes to the focused step."),
    ],
    mouse: &[],
    name: "stepper",
    playground: Some(playground::view),
    summary: "The steps of a wizard, drawn as joined square cells.",
};
