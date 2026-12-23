#[path = "../../../../examples/bottom_sheet/a_short_task.rs"]
mod a_short_task;
#[path = "../../../../examples/bottom_sheet/as_tall_as_its_content.rs"]
mod as_tall_as_its_content;
#[path = "../../../../examples/bottom_sheet/opened_from_code.rs"]
mod opened_from_code;
mod playground;
#[path = "../../../../examples/bottom_sheet/snap_points.rs"]
mod snap_points;

use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

const ANATOMY: &str = r#"BottomSheet::new(id, title)
    .trigger(trigger)
    .child(content)
    .footer(action)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "BottomSheet",
            note: "Made with BottomSheet::new(id, title). Its children are the content.",
            rows: &[
                api(
                    "snap_points",
                    &["impl IntoIterator<Item = Snap>"],
                    Some("[Snap::Percent(50.0)]"),
                    "Snap::Percent, Snap::Px or Snap::Auto. Use Auto alone.",
                ),
                api(
                    "snap",
                    &["usize"],
                    None,
                    "Controlled index into the snap points.",
                ),
                api(
                    "default_snap",
                    &["usize"],
                    Some("0"),
                    "Snap point it starts at.",
                ),
                api(
                    "on_snap_change",
                    &["Fn(usize, &mut Window, &mut App)"],
                    None,
                    "Runs when the user moves it to another snap point.",
                ),
                api(
                    "padded",
                    &["bool"],
                    Some("true"),
                    "Adds padding to the content. Turn it off for rows that run edge to edge.",
                ),
                api(
                    "show_close",
                    &["bool"],
                    Some("true"),
                    "Shows the close button.",
                ),
                api(
                    "contained",
                    &["bool"],
                    Some("false"),
                    "Stays inside its parent, for a preview or a phone frame.",
                ),
                api(
                    "footer",
                    &["impl IntoElement"],
                    None,
                    "A button at the bottom, one per row.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens it.",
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
        "Open a sheet from a sheet.",
        "Use it for a decision that needs an answer.",
    ],
    dos: &[
        "Put the primary action in the footer.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/bottom_sheet/a_short_task.rs"),
            text: "A few choices and one action in the footer, which closes the sheet.",
            title: "A short task",
            tsx: include_str!("../../../../examples/bottom_sheet/a_short_task.tsx"),
            view: a_short_task::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/bottom_sheet/snap_points.rs"),
            text: "It opens at the first height. Drag the handle, or press it, to change.",
            title: "Snap points",
            tsx: include_str!("../../../../examples/bottom_sheet/snap_points.tsx"),
            view: |_, cx| stateless(snap_points::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/bottom_sheet/as_tall_as_its_content.rs"),
            text: "For a few lines. Use auto alone.",
            title: "As tall as its content",
            tsx: include_str!("../../../../examples/bottom_sheet/as_tall_as_its_content.tsx"),
            view: |_, cx| stateless(as_tall_as_its_content::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/bottom_sheet/opened_from_code.rs"),
            text: "Leave the trigger out and call open on the handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/bottom_sheet/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
    ],
    instead: &[
        ("Dialog", "A decision that needs an answer, or a form on a wide screen."),
        ("ActionSheet", "A short list of actions."),
        ("Popover", "A small task that keeps the page usable."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next control and stays inside the sheet."),
        key(&["Shift+Tab"], "Moves to the previous control and stays inside the sheet."),
        key(&["Up"], "On the handle, goes to the next taller snap point."),
        key(&["Down"], "On the handle, goes to the next shorter snap point."),
        key(&["Enter", "Space"], "On the handle, cycles through the snap points."),
        key(&["Esc"], "Closes it. Focus returns to the trigger."),
    ],
    mouse: &[
        mouse(
            &["Drag"],
            "the handle or header",
            "Moves the sheet. It settles on the nearest snap point, or closes near the bottom.",
        ),
        mouse(&["Click"], "the handle", "Cycles through the snap points."),
    ],
    name: "bottom_sheet",
    playground: Some(playground::view),
    summary: "Modal sheet that rises from the bottom, with a drag handle and snap points, for a task on a phone.",
};
