#[path = "../../../../examples/notification_bell/clearing_the_count.rs"]
mod clearing_the_count;
#[path = "../../../../examples/notification_bell/named_and_disabled.rs"]
mod named_and_disabled;
mod playground;
#[path = "../../../../examples/notification_bell/unread_counts.rs"]
mod unread_counts;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "NotificationBell",
            note: "Made with NotificationBell::new(id). It has one size and one style.",
            rows: &[
                api("count", &["usize"], Some("0"), "Unread notifications."),
                api("label", &["impl Into<SharedString>"], None, "Replaces the accessible name."),
                api("disabled", &["bool"], Some("false"), "Turns the button off."),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Runs on a click, Enter or Space.",
                ),
            ],
        },
    ],
    donts: &[
        "Colour the badge. The count is the signal.",
    ],
    dos: &[
        "Keep the badge for unread, not for the total.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_bell/unread_counts.rs"),
            text: "0 hides the badge and above 99 it reads 99+.",
            title: "Unread counts",
            tsx: include_str!("../../../../examples/notification_bell/unread_counts.tsx"),
            view: |_, cx| stateless(unread_counts::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_bell/clearing_the_count.rs"),
            text: "The app owns the count.",
            title: "Clearing the count",
            tsx: include_str!("../../../../examples/notification_bell/clearing_the_count.tsx"),
            view: clearing_the_count::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_bell/named_and_disabled.rs"),
            text: "A label replaces the default name, \"Notifications\".",
            title: "Named and disabled",
            tsx: include_str!("../../../../examples/notification_bell/named_and_disabled.tsx"),
            view: |_, cx| stateless(named_and_disabled::example, cx),
        },
    ],
    instead: &[
        ("NotificationCenter", "The list of notifications, with its own bell."),
        ("IconButton", "Any other action shown as an icon."),
        ("Badge", "A state or a count in text."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the bell."),
        key(&["Enter", "Space"], "Presses the bell."),
    ],
    mouse: &[],
    name: "notification_bell",
    playground: Some(playground::view),
    summary: "A ghost icon button with a square count badge, the trigger of NotificationCenter.",
};
