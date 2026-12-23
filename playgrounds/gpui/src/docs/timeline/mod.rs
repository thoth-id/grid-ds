#[path = "../../../../examples/timeline/compact.rs"]
mod compact;
#[path = "../../../../examples/timeline/neutral_activity.rs"]
mod neutral_activity;
#[path = "../../../../examples/timeline/order_history.rs"]
mod order_history;
mod playground;
#[path = "../../../../examples/timeline/show_more.rs"]
mod show_more;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Timeline",
            note: "Made with Timeline::new(id).",
            rows: &[
                api(
                    "compact",
                    &["bool"],
                    Some("false"),
                    "Tightens the spacing.",
                ),
                api(
                    "items",
                    &["impl IntoIterator<Item = TimelineItem>"],
                    None,
                    "The history, newest first.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the list for screen readers.",
                ),
                api(
                    "max_items",
                    &["usize"],
                    None,
                    "Shows this many items and a \"Show more\" button.",
                ),
            ],
        },
        ApiPart {
            name: "TimelineItem",
            note: "Made with TimelineItem::new(title).",
            rows: &[
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "More about the item.",
                ),
                api(
                    "icon",
                    &["IconName"],
                    None,
                    "Drawn in the marker.",
                ),
                api(
                    "status",
                    &["TimelineStatus"],
                    None,
                    "Colours the marker. A word names it for screen readers.",
                ),
                api(
                    "time",
                    &["impl Into<SharedString>"],
                    None,
                    "Shown in Mono, as written.",
                ),
            ],
        },
    ],
    donts: &["Colour every marker."],
    dos: &["List the newest first.", "Give every item a time."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/timeline/order_history.rs"),
            text: "Only an item with a status gets colour.",
            title: "Order history",
            tsx: include_str!("../../../../examples/timeline/order_history.tsx"),
            view: |_, cx| stateless(order_history::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/timeline/neutral_activity.rs"),
            text: "Neutral is the normal state.",
            title: "Neutral activity",
            tsx: include_str!("../../../../examples/timeline/neutral_activity.tsx"),
            view: |_, cx| stateless(neutral_activity::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/timeline/show_more.rs"),
            text: "max_items shows that many items and a button for the rest.",
            title: "Show more",
            tsx: include_str!("../../../../examples/timeline/show_more.tsx"),
            view: |_, cx| stateless(show_more::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/timeline/compact.rs"),
            text: "compact tightens the spacing. The Product density does it too.",
            title: "Compact",
            tsx: include_str!("../../../../examples/timeline/compact.tsx"),
            view: |_, cx| stateless(compact::example, cx),
        },
    ],
    instead: &[
        ("Stepper", "The steps of a task that is not finished."),
        ("LogView", "A streaming log."),
        ("ChatThread", "A conversation."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the \"Show more\" button."),
        key(&["Enter", "Space"], "Shows the rest, or shows less."),
    ],
    mouse: &[],
    name: "timeline",
    playground: Some(playground::view),
    summary: "A vertical history of activity or an order: square markers joined by a line.",
};
