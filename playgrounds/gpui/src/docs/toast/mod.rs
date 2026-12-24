#[path = "../../../../examples/toast/a_short_message.rs"]
mod a_short_message;
mod playground;
#[path = "../../../../examples/toast/tones.rs"]
mod tones;
#[path = "../../../../examples/toast/until_the_work_ends.rs"]
mod until_the_work_ends;
#[path = "../../../../examples/toast/with_undo.rs"]
mod with_undo;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Toast",
            note: "Made with Toast::new(title), or from a &str. The window needs grid_gpui::init and a gpui_base Root. It shows at most 3.",
            rows: &[
                api(
                    "show",
                    &["&mut App", "impl Into<Toast>"],
                    None,
                    "Shows a toast and returns its ToastId.",
                ),
                api(
                    "close",
                    &["&mut App", "ToastId"],
                    None,
                    "Closes a toast from code. It does nothing when it is already closed.",
                ),
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "More about it, under the title.",
                ),
                api("tone", &["Tone"], Some("Tone::Neutral"), "State of the result."),
                api(
                    "action",
                    &["impl Into<SharedString>", "Fn(&mut Window, &mut App)"],
                    None,
                    "One button for a next step. The toast closes after it runs.",
                ),
                api(
                    "duration",
                    &["Duration"],
                    Some("5 seconds"),
                    "How long it stays. The time stops while the pointer or the focus is in a toast.",
                ),
                api(
                    "persistent",
                    &[],
                    None,
                    "Keeps it until the user or the app closes it.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut App)"],
                    None,
                    "Runs once when it closes, whoever closed it, also after the action.",
                ),
            ],
        },
    ],
    donts: &["Put an error that needs a decision in it. Use Alert or Confirm."],
    dos: &["Confirm actions that happen out of view.", "Offer Undo."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toast/a_short_message.rs"),
            text: "One line is enough for most results.",
            title: "A short message",
            tsx: include_str!("../../../../examples/toast/a_short_message.tsx"),
            view: |_, cx| stateless(a_short_message::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toast/tones.rs"),
            text: "Colour shows state only. A danger toast is announced at once.",
            title: "Tones",
            tsx: include_str!("../../../../examples/toast/tones.tsx"),
            view: |_, cx| stateless(tones::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toast/with_undo.rs"),
            text: "Do the work when the toast closes, so Undo can stop it.",
            title: "With undo",
            tsx: include_str!("../../../../examples/toast/with_undo.tsx"),
            view: with_undo::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toast/until_the_work_ends.rs"),
            text: "For work without a known end. Close it from code and show the result.",
            title: "Until the work ends",
            tsx: include_str!("../../../../examples/toast/until_the_work_ends.tsx"),
            view: |_, cx| stateless(until_the_work_ends::example, cx),
        },
    ],
    instead: &[
        ("Alert", "A message that stays in the page."),
        ("Banner", "A notice across the whole page."),
        ("Confirm", "A decision that matters."),
    ],
    keyboard: &[
        key(&["Tab"], "Reaches the action and dismiss buttons of a toast."),
        key(&["Enter", "Space"], "Presses the focused button."),
    ],
    mouse: &[],
    name: "toast",
    playground: Some(playground::view),
    summary: "Short message at the bottom right that closes on its own.",
};
