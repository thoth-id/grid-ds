#[path = "../../../../examples/toolbar/groups_of_controls.rs"]
mod groups_of_controls;
mod playground;
#[path = "../../../../examples/toolbar/vertical.rs"]
mod vertical;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Toolbar",
            note: "Made with Toolbar::new(id). Controls are children.",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "A control, such as IconButton, Toggle or ToggleGroup.",
                ),
                api(
                    "separator",
                    &[],
                    None,
                    "A thin line between two groups of controls.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name.",
                ),
                api(
                    "orientation",
                    &["Axis"],
                    Some("Axis::Horizontal"),
                    "Direction of the controls and of the arrow keys.",
                ),
            ],
        },
    ],
    donts: &[
        "Put inputs in it.",
        "Put more than about ten controls in it; move the rest into a Menu.",
    ],
    dos: &[
        "Group by task and keep each group to a handful of controls.",
        "Name icon-only controls.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toolbar/groups_of_controls.rs"),
            text: "Separators set the groups apart. A disabled button is skipped by the arrow keys.",
            title: "Groups of controls",
            tsx: include_str!("../../../../examples/toolbar/groups_of_controls.tsx"),
            view: groups_of_controls::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toolbar/vertical.rs"),
            text: "A column of tools. Up and Down move between them.",
            title: "Vertical",
            tsx: include_str!("../../../../examples/toolbar/vertical.tsx"),
            view: |_, cx| stateless(vertical::example, cx),
        },
    ],
    instead: &[
        ("Group", "Joined controls that stay separate tab stops."),
        ("ToggleGroup", "Only joined toggles."),
        ("Menu", "Actions that do not all fit."),
        ("Menubar", "The menus of an application."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters on the control used last, and leaves the toolbar."),
        key(
            &["Left", "Right"],
            "Move between the controls of a horizontal toolbar, wrapping around.",
        ),
        key(&["Up", "Down"], "Move between the controls of a vertical toolbar, wrapping around."),
        key(&["Home"], "Moves to the first control."),
        key(&["End"], "Moves to the last control."),
        key(&["Enter", "Space"], "Runs the control."),
    ],
    mouse: &[],
    name: "toolbar",
    playground: Some(playground::view),
    summary: "A row or column of related controls that is one tab stop.",
};
