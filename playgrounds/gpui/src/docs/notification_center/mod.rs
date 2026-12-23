#[path = "../../../../examples/notification_center/inbox.rs"]
mod inbox;
#[path = "../../../../examples/notification_center/loading_more.rs"]
mod loading_more;
#[path = "../../../../examples/notification_center/opened_from_code.rs"]
mod opened_from_code;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "NotificationCenter",
            note: "Made with NotificationCenter::new(id). It has no default_filter: the filter starts at All.",
            rows: &[
                api(
                    "items",
                    &["impl Into<Rc<[NotificationItem]>>"],
                    None,
                    "The notifications, newest first.",
                ),
                api(
                    "align",
                    &["Align"],
                    Some("Align::End"),
                    "Edge of the bell the popover lines up with.",
                ),
                api(
                    "close_on_select",
                    &["bool"],
                    Some("true"),
                    "Closes the panel after on_select.",
                ),
                api("filter", &["NotificationFilter"], None, "Controlled filter."),
                api(
                    "infinite",
                    &["bool"],
                    Some("false"),
                    "Loads more when the end of the list scrolls into view.",
                ),
                api("label", &["impl Into<SharedString>"], None, "Title and name of the panel."),
                api("loading", &["bool"], Some("false"), "Shows a spinner after the last item."),
                api("now", &["i64"], None, "Fixes the clock, in seconds since the Unix epoch."),
                api(
                    "utc_offset",
                    &["i32"],
                    Some("0"),
                    "Offset of the time zone from UTC in minutes.",
                ),
                api(
                    "unread_count",
                    &["usize"],
                    None,
                    "The real total when items is only the first page.",
                ),
                api("width", &["Pixels"], Some("400px"), "Width of the popover."),
                api("default_open", &["bool"], Some("false"), "Starts it open."),
                api("open", &["bool"], None, "Controlled state."),
                api("handle", &["&OpenHandle"], None, "Opens and closes it from code."),
                api(
                    "on_open, on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Run when the user or the handle asks.",
                ),
                api(
                    "on_filter_change",
                    &["Fn(NotificationFilter, &mut Window, &mut App)"],
                    None,
                    "Gets the new filter.",
                ),
                api(
                    "on_load_more",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Shows \"Load more\". Set it only while there is more.",
                ),
                api(
                    "on_read, on_unread",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "The user marked an item.",
                ),
                api(
                    "on_read_all",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "The user marked all read.",
                ),
                api(
                    "on_select",
                    &["Fn(&NotificationItem, &mut Window, &mut App)"],
                    None,
                    "The user opened an item.",
                ),
            ],
        },
        ApiPart {
            name: "NotificationItem",
            note: "Made with NotificationItem::new(id, title, time), with time in seconds since the Unix epoch.",
            rows: &[
                api("body", &["impl Into<SharedString>"], None, "Up to two lines."),
                api("icon", &["IconName"], Some("Notifications"), "Icon of the item."),
                api(
                    "read",
                    &["bool"],
                    Some("false"),
                    "Unread items have a square and a heavier title.",
                ),
                api(
                    "tone",
                    &["Tone"],
                    Some("Tone::Neutral"),
                    "Colour of the icon and the unread square.",
                ),
                api("id()", &["&SharedString"], None, "Returns the id."),
                api("is_read()", &["bool"], None, "Returns whether it was read."),
            ],
        },
    ],
    donts: &[
        "Use it for short results of an action. Use Toast.show().",
    ],
    dos: &[
        "Keep titles to one line and bodies to two.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_center/inbox.rs"),
            text: "The app keeps the items and marks them read. Only the tone gets colour.",
            title: "Inbox",
            tsx: include_str!("../../../../examples/notification_center/inbox.tsx"),
            view: inbox::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_center/loading_more.rs"),
            text: "Pass the load handler only while there is more.",
            title: "Loading more",
            tsx: include_str!("../../../../examples/notification_center/loading_more.tsx"),
            view: loading_more::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/notification_center/opened_from_code.rs"),
            text: "Open it from another control with a ref or a handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/notification_center/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
    ],
    instead: &[
        ("Toast", "The result of an action the user just took."),
        ("Banner", "A notice across the whole page."),
        ("Timeline", "The activity of one record."),
        ("NotificationBell", "Only the count, with your own panel."),
    ],
    keyboard: &[
        key(&["Enter", "Space"], "On the bell, opens the panel. On an item, opens it."),
        key(&["Down"], "Next item."),
        key(&["Up"], "Previous item."),
        key(&["Home"], "First item."),
        key(&["End"], "Last item."),
        key(&["Right"], "Goes to the mark read button of the item."),
        key(&["Left"], "Goes back to the item."),
        key(&["Tab"], "Moves between the button, the filter and the list."),
        key(&["Esc"], "Closes the panel. Focus returns to the bell."),
    ],
    mouse: &[],
    name: "notification_center",
    playground: Some(playground::view),
    summary: "A bell that opens a panel of notifications grouped by day, a popover from 640px up \
              and a side panel or sheet below.",
};
