#[path = "../../../../examples/dialog/opened_from_code.rs"]
mod opened_from_code;
mod playground;
#[path = "../../../../examples/dialog/side_panel.rs"]
mod side_panel;

use super::{ApiPart, Doc, Example, api, key};

const ANATOMY: &str = r#"Dialog::new(id)
    .trigger(trigger)
    .child(DialogHeader::new().child(DialogTitle::new(title)))
    .child(DialogContent::new().child(DialogDescription::new(description)))
    .child(DialogFooter::new().child(action))"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Dialog",
            note: "Made with Dialog::new(id). The parts are children, in the order written.",
            rows: &[
                api("default_open", &["bool"], Some("false"), "Starts it open."),
                api(
                    "dismissible",
                    &["bool"],
                    Some("true"),
                    "Whether Esc, a press outside and the close button close it.",
                ),
                api(
                    "handle",
                    &["&OpenHandle"],
                    None,
                    "Opens and closes it from code.",
                ),
                api(
                    "initial_focus",
                    &["&FocusHandle"],
                    None,
                    "Where focus goes when it opens, such as a field.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names it for screen readers. Set it to the text of the title.",
                ),
                api(
                    "open",
                    &["bool"],
                    None,
                    "Controlled state. It asks to change through on_open and on_close.",
                ),
                api(
                    "show_close",
                    &["bool"],
                    Some("true"),
                    "Shows the close button. Ignored when not dismissible.",
                ),
                api(
                    "side",
                    &["DialogSide"],
                    None,
                    "Makes it a panel that slides in from an edge.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "Opens it on a click, or on Enter and Space when focused.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    None,
                    "440px for a centred dialog and 380px for a side panel.",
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
            ],
        },
        ApiPart {
            name: "close_dialog",
            note: "A function, for the buttons of a DialogFooter.",
            rows: &[api(
                "close_dialog",
                &["&mut Window", "&mut App"],
                None,
                "Asks the dialog around the focused element to close.",
            )],
        },
    ],
    donts: &[
        "Open a dialog from a dialog.",
        "Leave it without a title or a label.",
    ],
    dos: &[
        "Put the confirm action last and name it with the verb: \"Delete project\".",
        "Use Confirm for a plain yes or no question.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/dialog/side_panel.rs"),
            text: "For filters and details. It slides in from an edge and stays modal.",
            title: "Side panel",
            tsx: include_str!("../../../../examples/dialog/side_panel.tsx"),
            view: side_panel::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/dialog/opened_from_code.rs"),
            text: "Leave the trigger out and call open on the handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/dialog/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
    ],
    instead: &[
        ("Confirm", "A plain yes or no question."),
        ("BottomSheet", "A task on a phone, with drag."),
        ("Popover", "A small task that keeps the page usable."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next control and stays inside the dialog."),
        key(&["Shift+Tab"], "Moves to the previous control and stays inside the dialog."),
        key(&["Esc"], "Closes it when dismissible. Focus returns to the trigger."),
    ],
    mouse: &[],
    name: "dialog",
    playground: Some(playground::view),
    summary: "Modal window with a header, a body and a footer. With side, it is a panel that slides in from an edge.",
};
