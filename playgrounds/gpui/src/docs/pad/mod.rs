mod playground;
#[path = "../../../../examples/pad/scene_launcher.rs"]
mod scene_launcher;
#[path = "../../../../examples/pad/soundboard.rs"]
mod soundboard;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Pad",
            note: "Made with Pad::new(id, label).",
            rows: &[
                api(
                    "shortcut",
                    &["impl Into<SharedString>"],
                    None,
                    "Drawn as a key cap. Grid does not bind the key.",
                ),
                api(
                    "meta",
                    &["impl Into<SharedString>"],
                    None,
                    "A mono caption such as a duration.",
                ),
                api("icon", &["IconName"], None, "Material Symbols glyph."),
                api(
                    "on_trigger",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs on click, Enter and Space.",
                ),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs on right-click, Shift with a click or Shift with Enter.",
                ),
                api(
                    "selected",
                    &["bool"],
                    Some("false"),
                    "Marks the current pad.",
                ),
                api(
                    "active",
                    &["bool"],
                    None,
                    "Marks a pad that is playing and shows progress.",
                ),
                api("progress", &["f32"], Some("0.0"), "0 to 100, while active."),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims it and takes it out of the arrow order.",
                ),
            ],
        },
        ApiPart {
            name: "PadGrid",
            note: "Made with PadGrid::new(id, label). The label is required.",
            rows: &[
                api(
                    "pads",
                    &["impl IntoIterator<Item = Pad>"],
                    None,
                    "The pads, in order.",
                ),
                api(
                    "min_width",
                    &["f32"],
                    Some("190.0"),
                    "Least width of a cell, in px.",
                ),
            ],
        },
    ],
    donts: &[
        "Use a pad for a setting that stays on.",
        "Show a key that does nothing.",
    ],
    dos: &[
        "Put the key on the pad so people learn it.",
        "Keep labels to one or two words.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pad/soundboard.rs"),
            text: "Each pad has a key cap and a duration. The one playing shows its progress. The keys work while a pad has focus.",
            title: "Soundboard",
            tsx: include_str!("../../../../examples/pad/soundboard.tsx"),
            view: soundboard::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pad/scene_launcher.rs"),
            text: "Right-click, Shift with a click or Shift with Enter selects a pad without starting it.",
            title: "Scene launcher",
            tsx: include_str!("../../../../examples/pad/scene_launcher.tsx"),
            view: scene_launcher::example,
        },
    ],
    instead: &[
        ("Toggle", "A setting that stays on."),
        ("Button", "A single action."),
        ("TilePicker", "Picking an option rather than firing an action."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters the grid on one pad and leaves it."),
        key(&["Left", "Right"], "Move to the previous or next pad, wrapping around."),
        key(&["Up", "Down"], "Move between rows."),
        key(&["Home"], "Moves to the first pad."),
        key(&["End"], "Moves to the last pad."),
        key(&["Enter", "Space"], "Triggers the pad."),
        key(&["Shift+Enter"], "Selects the pad."),
    ],
    mouse: &[
        mouse(&["Right click"], "", "Selects the pad without triggering it."),
        mouse(&["Shift+Click"], "", "Selects the pad without triggering it."),
    ],
    name: "pad",
    playground: Some(playground::view),
    summary: "A trigger tile for soundboards, scene launchers and shortcut grids.",
};
