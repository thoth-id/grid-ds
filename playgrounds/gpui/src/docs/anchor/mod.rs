#[path = "../../../../examples/anchor/hover_hint.rs"]
mod hover_hint;
mod playground;
#[path = "../../../../examples/anchor/sides_and_alignment.rs"]
mod sides_and_alignment;
#[path = "../../../../examples/anchor/status_picker.rs"]
mod status_picker;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Anchor",
            note: "Made with Anchor::new(id). The panel is its children.",
            rows: &[
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens the panel.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "What the panel shows.",
                ),
                api(
                    "side",
                    &["AnchorSide"],
                    Some("AnchorSide::Bottom"),
                    "The side the panel opens on.",
                ),
                api(
                    "align",
                    &["Align"],
                    Some("Align::Start"),
                    "How the panel lines up along the trigger.",
                ),
                api(
                    "offset",
                    &["Pixels"],
                    Some("px(4.0)"),
                    "Gap to the trigger.",
                ),
                api(
                    "flip",
                    &["bool"],
                    Some("true"),
                    "Opens on the opposite side when it does not fit.",
                ),
                api(
                    "mode",
                    &["AnchorMode"],
                    Some("AnchorMode::Click"),
                    "What opens it.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name of the panel in click mode.",
                ),
                api(
                    "handle",
                    &["&OpenHandle"],
                    None,
                    "Opens and closes it from code.",
                ),
                api("open", &["bool"], None, "Controlled state."),
                api("default_open", &["bool"], Some("false"), "Starts it open."),
                api(
                    "on_open",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when it is asked to open.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when it is asked to close.",
                ),
            ],
        },
    ],
    donts: &[
        "Put controls in a panel that opens on hover.",
        "Use it where Popover or Menu already fits.",
    ],
    dos: &[
        "Draw the panel with tokens and a 1px border.",
        "Give a panel with controls a name.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/anchor/status_picker.rs"),
            text: "A click opens the panel. Picking a status closes it from code.",
            title: "Status picker",
            tsx: include_str!("../../../../examples/anchor/status_picker.tsx"),
            view: status_picker::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/anchor/hover_hint.rs"),
            text: "With mode hover it opens on hover or focus and never takes the focus.",
            title: "Hover hint",
            tsx: include_str!("../../../../examples/anchor/hover_hint.tsx"),
            view: |_, cx| stateless(hover_hint::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/anchor/sides_and_alignment.rs"),
            text: "Side picks where the panel opens and align how it lines up.",
            title: "Sides and alignment",
            tsx: include_str!("../../../../examples/anchor/sides_and_alignment.tsx"),
            view: |_, cx| stateless(sides_and_alignment::example, cx),
        },
    ],
    instead: &[
        ("Popover", "A panel that already has a Grid surface."),
        ("Menu", "A list of actions."),
        ("HoverCard", "A preview card for a link or a name."),
        ("Tooltip", "A short name or hint."),
    ],
    keyboard: &[
        key(&["Enter", "Space"], "In click mode, opens or closes the panel."),
        key(&["Tab"], "Moves through the panel. It closes when focus leaves it."),
        key(&["Esc"], "Closes it. In click mode focus returns to the trigger."),
    ],
    mouse: &[],
    name: "anchor",
    playground: Some(playground::view),
    summary: "A floating panel attached to a trigger, with no style of its own. You draw what is inside.",
};
