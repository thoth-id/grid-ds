#[path = "../../../../examples/popover/a_small_form.rs"]
mod a_small_form;
#[path = "../../../../examples/popover/aligned_to_the_end.rs"]
mod aligned_to_the_end;
#[path = "../../../../examples/popover/closed_from_code.rs"]
mod closed_from_code;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"Popover::new(id)
    .trigger(trigger)
    .child(content)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Popover",
            note: "Made with Popover::new(id). Its children are the content. To open on hover, use HoverCard.",
            rows: &[
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens the panel.",
                ),
                api(
                    "align",
                    &["Align"],
                    Some("Align::Start"),
                    "Edge of the trigger it lines up with: Start, Center or End.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the panel for screen readers.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    Some("px(260.0)"),
                    "Width of the panel.",
                ),
                api(
                    "default_open",
                    &["bool"],
                    Some("false"),
                    "Starts it open.",
                ),
                api(
                    "open",
                    &["bool"],
                    None,
                    "Controlled state. It asks to change through on_open and on_close.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the user or the handle asks to close it.",
                ),
                api(
                    "on_open",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the user or the handle asks to open it.",
                ),
                api(
                    "handle",
                    &["&OpenHandle"],
                    None,
                    "Opens and closes it from code.",
                ),
            ],
        },
    ],
    donts: &[
        "Put essential information only in a hover card.",
        "Put a long form in it.",
    ],
    dos: &[
        "Keep it to one short task.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/popover/a_small_form.rs"),
            text: "Keep it to one short task. Opening it moves focus to the panel, and Tab reaches the field.",
            title: "A small form",
            tsx: include_str!("../../../../examples/popover/a_small_form.tsx"),
            view: a_small_form::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/popover/aligned_to_the_end.rs"),
            text: "For a trigger at the right edge. The panel also moves to stay inside the window.",
            title: "Aligned to the end",
            tsx: include_str!("../../../../examples/popover/aligned_to_the_end.tsx"),
            view: |_, cx| stateless(aligned_to_the_end::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/popover/closed_from_code.rs"),
            text: "Close it after the task with a handle.",
            title: "Closed from code",
            tsx: include_str!("../../../../examples/popover/closed_from_code.tsx"),
            view: closed_from_code::example,
        },
    ],
    instead: &[
        ("Tooltip", "Only a few words that name a control."),
        ("HoverCard", "A preview of a person or a link on hover."),
        ("Dialog", "A decision that blocks the page."),
        ("Anchor", "A floating panel with your own look."),
    ],
    keyboard: &[
        key(&["Enter", "Space"], "On the trigger, opens it and moves focus inside."),
        key(&["Tab"], "Moves through the panel, and closes it on the way out."),
        key(&["Esc"], "Closes it. Focus returns to the trigger."),
    ],
    mouse: &[],
    name: "popover",
    playground: Some(playground::view),
    summary: "Floating panel under a trigger, for one small form or a few details.",
};
