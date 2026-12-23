#[path = "../../../../examples/confirm/asked_from_code.rs"]
mod asked_from_code;
#[path = "../../../../examples/confirm/destructive_action.rs"]
mod destructive_action;
#[path = "../../../../examples/confirm/failed_action.rs"]
mod failed_action;
#[path = "../../../../examples/confirm/opened_from_code.rs"]
mod opened_from_code;
#[path = "../../../../examples/confirm/plain_question.rs"]
mod plain_question;
mod playground;
#[path = "../../../../examples/confirm/slow_action.rs"]
mod slow_action;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"Confirm::new(id, title, description)
    .trigger(trigger)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Confirm",
            note: "Made with Confirm::new(id, title, description). Children show under the description. A click on the scrim does not close it.",
            rows: &[
                api(
                    "action_label",
                    &["impl Into<SharedString>"],
                    Some("\"Confirm\""),
                    "Text of the action button. Name it with the verb.",
                ),
                api(
                    "cancel_label",
                    &["impl Into<SharedString>"],
                    Some("\"Cancel\""),
                    "Text of the other button.",
                ),
                api(
                    "destructive",
                    &["bool"],
                    Some("false"),
                    "Makes the action a danger button.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    Some("440px"),
                    "Width of the dialog.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens it.",
                ),
                api(
                    "on_action",
                    &["Fn(&mut Window, &mut App) -> ActionResult"],
                    None,
                    "Runs on the action. Return ActionResult::Wait for work that takes time.",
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
        ApiPart {
            name: "Confirm::ask",
            note: "Both need grid_gpui::init and a gpui_base Root.",
            rows: &[
                api(
                    "ask",
                    &["ConfirmOptions", "&mut Window", "&mut App"],
                    None,
                    "Asks from code. Resolves to true for the action and false otherwise.",
                ),
                api(
                    "alert",
                    &["ConfirmOptions", "&mut Window", "&mut App"],
                    None,
                    "A message with one button. Ends when it is closed.",
                ),
            ],
        },
        ApiPart {
            name: "ConfirmOptions",
            note: "Made with ConfirmOptions::new(title, description).",
            rows: &[
                api(
                    "action_label",
                    &["impl Into<SharedString>"],
                    Some("\"Confirm\" or \"OK\""),
                    "Text of the action button.",
                ),
                api(
                    "cancel_label",
                    &["impl Into<SharedString>"],
                    Some("\"Cancel\""),
                    "Text of the other button. An alert has none.",
                ),
                api(
                    "destructive",
                    &["bool"],
                    Some("false"),
                    "Makes the action a danger button.",
                ),
                api(
                    "on_action",
                    &["Fn(&mut Window, &mut App) -> ActionResult"],
                    None,
                    "Runs on the action.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    Some("440px"),
                    "Width of the dialog.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for information the person can ignore.",
        "Ask \"Are you sure?\" and nothing else.",
    ],
    dos: &[
        "Name the action with the verb: \"Delete project\".",
        "Say what will be lost.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/destructive_action.rs"),
            text: "Name the action with the verb and say what will be lost.",
            title: "Destructive action",
            tsx: include_str!("../../../../examples/confirm/destructive_action.tsx"),
            view: |_, cx| stateless(destructive_action::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/plain_question.rs"),
            text: "Without labels the buttons say Cancel and Confirm.",
            title: "Plain question",
            tsx: include_str!("../../../../examples/confirm/plain_question.tsx"),
            view: |_, cx| stateless(plain_question::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/slow_action.rs"),
            text: "The action button shows a spinner and the dialog stays open until the work ends.",
            title: "Slow action",
            tsx: include_str!("../../../../examples/confirm/slow_action.tsx"),
            view: |_, cx| stateless(slow_action::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/failed_action.rs"),
            text: "The message of the error shows in the dialog and focus returns to Cancel.",
            title: "Failed action",
            tsx: include_str!("../../../../examples/confirm/failed_action.tsx"),
            view: |_, cx| stateless(failed_action::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/opened_from_code.rs"),
            text: "Leave the trigger out and call open on the handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/confirm/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/confirm/asked_from_code.rs"),
            text: "Confirm::ask waits for the answer. Confirm::alert has one button, for a message.",
            title: "Asked from code",
            tsx: include_str!("../../../../examples/confirm/asked_from_code.tsx"),
            view: asked_from_code::example,
        },
    ],
    instead: &[
        ("Dialog", "A form or a task with its own buttons."),
        ("Alert", "Information the person can ignore."),
        ("ActionSheet", "A short list of actions on a phone."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next button and stays inside."),
        key(&["Shift+Tab"], "Moves to the previous button and stays inside."),
        key(&["Enter"], "Presses the focused button. Focus starts on Cancel."),
        key(&["Esc"], "Cancels, unless the action is running."),
    ],
    mouse: &[],
    name: "confirm",
    playground: Some(playground::view),
    summary: "Modal that interrupts for a decision that matters, with its two buttons built in.",
};
