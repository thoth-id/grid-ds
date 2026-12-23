#[path = "../../../../examples/tooltip/below_the_control.rs"]
mod below_the_control;
#[path = "../../../../examples/tooltip/longer_delay.rs"]
mod longer_delay;
#[path = "../../../../examples/tooltip/on_icon_buttons.rs"]
mod on_icon_buttons;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Tooltip",
            note: "Made with Tooltip::new(id, trigger, content).",
            rows: &[
                api(
                    "delay",
                    &["Duration"],
                    Some("400ms"),
                    "Time of hover or focus before it shows.",
                ),
                api(
                    "side",
                    &["TooltipSide"],
                    Some("TooltipSide::Top"),
                    "Side of the control. It takes the other one when there is no room.",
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
        "Put anything interactive or essential in it.",
        "Repeat the label of a button.",
    ],
    dos: &[
        "Use it for icon-only buttons.",
        "Keep it to a few words.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tooltip/on_icon_buttons.rs"),
            text: "The most common use: it says what the icon does.",
            title: "On icon buttons",
            tsx: include_str!("../../../../examples/tooltip/on_icon_buttons.tsx"),
            view: |_, cx| stateless(on_icon_buttons::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tooltip/below_the_control.rs"),
            text: "For a control at the top edge of the window.",
            title: "Below the control",
            tsx: include_str!("../../../../examples/tooltip/below_the_control.tsx"),
            view: |_, cx| stateless(below_the_control::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tooltip/longer_delay.rs"),
            text: "For a hint that is rarely needed, so it does not get in the way.",
            title: "Longer delay",
            tsx: include_str!("../../../../examples/tooltip/longer_delay.tsx"),
            view: |_, cx| stateless(longer_delay::example, cx),
        },
    ],
    instead: &[
        ("Popover", "Anything the person can click or type in."),
        ("HoverCard", "A preview of a person or a link."),
    ],
    keyboard: &[
        key(&["Tab"], "Focus on the control shows it after the delay. Moving on hides it."),
        key(&["Esc"], "Hides it."),
    ],
    mouse: &[],
    name: "tooltip",
    playground: Some(playground::view),
    summary: "Short label that names a control on hover or focus.",
};
