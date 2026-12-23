#[path = "../../../../examples/action_sheet/actions_on_an_order.rs"]
mod actions_on_an_order;
#[path = "../../../../examples/action_sheet/opened_from_code.rs"]
mod opened_from_code;
mod playground;
#[path = "../../../../examples/action_sheet/with_a_description.rs"]
mod with_a_description;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ActionSheet",
            note: "Made with ActionSheet::new(id, title). The title is required.",
            rows: &[
                api(
                    "actions",
                    &["impl IntoIterator<Item = SheetAction>"],
                    None,
                    "The actions, in order.",
                ),
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "A muted line under the title.",
                ),
                api(
                    "cancel_label",
                    &["impl Into<SharedString>"],
                    Some("\"Cancel\""),
                    "Text of the last button.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "Opens it on a click.",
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
                api(
                    "contained",
                    &["bool"],
                    Some("false"),
                    "Draws it inside its parent instead of over the window.",
                ),
            ],
        },
        ApiPart {
            name: "SheetAction",
            note: "Made with SheetAction::new(label). There is no sheet-wide on_select.",
            rows: &[
                api("icon", &["IconName"], None, "Icon before the label."),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger for an action that cannot be undone.",
                ),
                api("disabled", &["bool"], Some("false"), "Cannot be chosen."),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs after the sheet closes.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for navigation or forms; use BottomSheet.",
        "Leave it without a title or a label.",
    ],
    dos: &[
        "Keep it to 2 to 5 actions.",
        "Start each action with a verb.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/action_sheet/actions_on_an_order.rs"),
            text: "The danger action goes last. A disabled one cannot be chosen.",
            title: "Actions on an order",
            tsx: include_str!("../../../../examples/action_sheet/actions_on_an_order.tsx"),
            view: actions_on_an_order::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/action_sheet/with_a_description.rs"),
            text: "A muted line above the actions, and another label for Cancel.",
            title: "With a description",
            tsx: include_str!("../../../../examples/action_sheet/with_a_description.tsx"),
            view: |_, cx| stateless(with_a_description::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/action_sheet/opened_from_code.rs"),
            text: "Leave the trigger out and call open on the handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/action_sheet/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
    ],
    instead: &[
        ("BottomSheet", "Navigation, forms or other content."),
        ("Menu", "Actions next to a button on a wide screen."),
        ("Confirm", "A plain yes or no question."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next action and stays inside the sheet."),
        key(&["Shift+Tab"], "Moves to the previous action and stays inside the sheet."),
        key(&["Enter", "Space"], "Chooses the focused action."),
        key(&["Esc"], "Closes it. Focus returns to the trigger."),
    ],
    mouse: &[],
    name: "action_sheet",
    playground: Some(playground::view),
    summary: "A bottom sheet with a short list of actions and a Cancel button. Choosing one closes it.",
};
