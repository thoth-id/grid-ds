#[path = "../../../../examples/chat_composer/a_custom_action.rs"]
mod a_custom_action;
#[path = "../../../../examples/chat_composer/keep_a_draft_that_fails.rs"]
mod keep_a_draft_that_fails;
mod playground;
#[path = "../../../../examples/chat_composer/send_a_message.rs"]
mod send_a_message;
#[path = "../../../../examples/chat_composer/slots_around_the_box.rs"]
mod slots_around_the_box;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ChatComposer",
            note: "Made with ChatComposer::new(id, &state), over an InputState::multi_line. The app owns the text.",
            rows: &[
                api("action", &["FnOnce(ChatComposerContext, &mut Window, &mut App) -> impl IntoElement"], None, "Replaces the send button."),
                api("disabled", &["bool"], Some("false"), "Turns off the box, attach and send. Disable your own buttons yourself."),
                api("label", &["impl Into<SharedString>"], Some("\"Message\""), "Accessible name of the text box."),
                api("leading", &["impl IntoElement"], None, "A control before the text box. Call it once per control."),
                api("max_rows", &["usize"], Some("6"), "Lines it grows to before it scrolls."),
                api("on_attach", &["Fn(&mut Window, &mut App)"], None, "Adds an attach button first. Prefer leading for anything new."),
                api("on_send", &["Fn(SharedString, &mut Window, &mut App)"], None, "Gets the trimmed text, after the box was cleared. Without it nothing can send."),
                api("placeholder", &["impl Into<SharedString>"], Some("\"Write a message\""), "Text of the empty box."),
                api("trailing", &["impl IntoElement"], None, "A control after the text box. Call it once per control."),
            ],
        },
        ApiPart {
            name: "ChatComposerContext",
            note: "What the action function receives.",
            rows: &[
                api("disabled", &["bool"], None, "The composer is disabled."),
                api("empty", &["bool"], None, "The text is blank."),
                api("value", &["SharedString"], None, "The text as typed."),
                api("send", &["&mut Window, &mut App"], None, "Sends the trimmed text and clears the box."),
            ],
        },
    ],
    donts: &["Put a second send button next to the built-in one. Use action."],
    dos: &["Keep the draft when sending fails.", "Give each extra button an accessible name."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_composer/send_a_message.rs"),
            text: "Enter sends and Shift+Enter breaks the line. The button stays off while the text is blank.",
            title: "Send a message",
            tsx: include_str!("../../../../examples/chat_composer/send_a_message.tsx"),
            view: send_a_message::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_composer/slots_around_the_box.rs"),
            text: "Controls go before and after the text box, in a fixed order.",
            title: "Slots around the box",
            tsx: include_str!("../../../../examples/chat_composer/slots_around_the_box.tsx"),
            view: slots_around_the_box::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_composer/a_custom_action.rs"),
            text: "The send button can become a Stop button while a reply arrives.",
            title: "A custom action",
            tsx: include_str!("../../../../examples/chat_composer/a_custom_action.tsx"),
            view: a_custom_action::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_composer/keep_a_draft_that_fails.rs"),
            text: "The box is cleared before on_send, so put the text back when sending fails. The first try fails here.",
            title: "Keep a draft that fails",
            tsx: include_str!("../../../../examples/chat_composer/keep_a_draft_that_fails.tsx"),
            view: keep_a_draft_that_fails::example,
        },
    ],
    instead: &[
        ("Input", "A longer text that is saved with a form. Use InputTextArea."),
        ("Command", "Running an action by typing."),
    ],
    keyboard: &[
        key(&["Enter"], "Sends the message from the text box."),
        key(&["Shift+Enter"], "Breaks the line."),
        key(&["Tab"], "Moves through the buttons and the text box."),
        key(&["Enter", "Space"], "Presses the focused button."),
    ],
    mouse: &[],
    name: "chat_composer",
    playground: Some(playground::view),
    summary: "A message box that grows with its text, with a send button and room for other controls.",
};
