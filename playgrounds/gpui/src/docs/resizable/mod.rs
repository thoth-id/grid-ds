#[path = "../../../../examples/resizable/controlled_sizes.rs"]
mod controlled_sizes;
#[path = "../../../../examples/resizable/nested.rs"]
mod nested;
mod playground;
#[path = "../../../../examples/resizable/side_by_side.rs"]
mod side_by_side;
#[path = "../../../../examples/resizable/stacked.rs"]
mod stacked;

use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Resizable",
            note: "Made with Resizable::new(id).",
            rows: &[
                api(
                    "panel",
                    &["ResizablePanel"],
                    None,
                    "Adds a panel, with a handle before it after the first.",
                ),
                api("bordered", &["bool"], Some("true"), "Turn it off for a group inside a panel."),
                api(
                    "default_sizes",
                    &["impl IntoIterator<Item = f32>"],
                    None,
                    "Starting sizes of all panels, in percent.",
                ),
                api(
                    "direction",
                    &["ResizableDirection"],
                    Some("Horizontal"),
                    "Side by side or stacked.",
                ),
                api(
                    "sizes",
                    &["impl IntoIterator<Item = f32>"],
                    None,
                    "Controlled sizes in percent. Pair it with on_layout.",
                ),
                api("step", &["f32"], Some("5.0"), "Percent one arrow key press moves a handle."),
                api(
                    "on_layout",
                    &["Fn(&[f32], &mut Window, &mut App)"],
                    None,
                    "Gets the sizes each time they change.",
                ),
            ],
        },
        ApiPart {
            name: "ResizablePanel",
            note: "Made with ResizablePanel::new(). It clips what does not fit.",
            rows: &[
                api("child", &["impl IntoElement"], None, "Adds content."),
                api(
                    "default_size",
                    &["f32"],
                    None,
                    "Starting size in percent. Panels without one share what is left.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the handle after this panel for screen readers.",
                ),
                api("max_size", &["f32"], Some("100.0"), "Largest size in percent."),
                api("min_size", &["f32"], Some("10.0"), "Smallest size in percent."),
            ],
        },
    ],
    donts: &[
        "Use it for two columns that never change. Use a plain grid.",
    ],
    dos: &[
        "Set a smallest size so a panel stays usable.",
        "Give the container a height.",
        "Name each handle with the label of the panel before it.",
    ],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/resizable/side_by_side.rs"),
            text: "The files panel stays between 20% and 50%.",
            title: "Side by side",
            tsx: include_str!("../../../../examples/resizable/side_by_side.tsx"),
            view: |_, cx| stateless(side_by_side::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/resizable/stacked.rs"),
            text: "Panels one above the other.",
            title: "Stacked",
            tsx: include_str!("../../../../examples/resizable/stacked.tsx"),
            view: |_, cx| stateless(stacked::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/resizable/nested.rs"),
            text: "Put a second group inside a panel for a mixed layout.",
            title: "Nested",
            tsx: include_str!("../../../../examples/resizable/nested.tsx"),
            view: |_, cx| stateless(nested::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/resizable/controlled_sizes.rs"),
            text: "The app holds the sizes, so it can show or reset them.",
            title: "Controlled sizes",
            tsx: include_str!("../../../../examples/resizable/controlled_sizes.tsx"),
            view: controlled_sizes::example,
        },
    ],
    instead: &[
        ("Sidebar", "The navigation of an app, at a fixed width."),
        ("AppShell", "The frame of an app with a side column."),
        ("Accordion", "Sections that open and close."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the handles."),
        key(&["Left"], "Shrinks the panel before the handle, side by side."),
        key(&["Right"], "Grows the panel before the handle, side by side."),
        key(&["Up"], "Shrinks the panel before the handle, stacked."),
        key(&["Down"], "Grows the panel before the handle, stacked."),
        key(&["Home"], "Takes the panel before the handle to its smallest size."),
        key(&["End"], "Takes the panel before the handle to its largest size."),
    ],
    mouse: &[
        mouse(&["Drag"], "a divider", "Resizes the panels beside it."),
    ],
    name: "resizable",
    playground: Some(playground::view),
    summary: "Panels split by 1px lines that you drag to change their sizes.",
};
