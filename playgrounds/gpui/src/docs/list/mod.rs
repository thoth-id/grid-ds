#[path = "../../../../examples/list/actions_on_a_row.rs"]
mod actions_on_a_row;
#[path = "../../../../examples/list/danger_and_muted_rows.rs"]
mod danger_and_muted_rows;
#[path = "../../../../examples/list/people.rs"]
mod people;
mod playground;
#[path = "../../../../examples/list/rows_from_data.rs"]
mod rows_from_data;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"List::new(id).child(
    ListRow::new(id, title)
        .child(ListLeading::new().child(avatar))
        .child(ListTrailing::new().child(badge))
        .child(ListActions::new().child(button)),
)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "List",
            note: "Made with List::new(id). Rows are ListRow values: there is no items list as in React.",
            rows: &[
                api("child", &["ListRow"], None, "Adds a row."),
                api(
                    "children",
                    &["impl IntoIterator<Item = ListRow>"],
                    None,
                    "Adds rows, in order.",
                ),
                api(
                    "height",
                    &["Pixels"],
                    Some("px(400.0)"),
                    "Height of a list made with rows, which scrolls.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the list for screen readers.",
                ),
                api(
                    "rows",
                    &["usize", "Fn(usize, &mut Window, &mut App) -> ListRow"],
                    None,
                    "Builds only the rows in view, for thousands of rows. GPUI only.",
                ),
                api(
                    "wrap",
                    &["bool"],
                    Some("false"),
                    "Descriptions wrap instead of ending with an ellipsis.",
                ),
            ],
        },
        ApiPart {
            name: "ListRow",
            note: "Made with ListRow::new(id, title).",
            rows: &[
                api(
                    "chevron",
                    &["bool"],
                    Some("false"),
                    "Trailing chevron, for rows that open something.",
                ),
                api(
                    "child",
                    &["ListLeading", "ListTrailing", "ListActions"],
                    None,
                    "Sets a part.",
                ),
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "A second line in muted ink.",
                ),
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Makes the row a link that opens in the browser.",
                ),
                api(
                    "icon",
                    &["IconName", "IconSource"],
                    None,
                    "Leading icon in muted ink. A ListLeading wins over it.",
                ),
                api(
                    "muted",
                    &["bool"],
                    Some("false"),
                    "Subtle ink, for an unavailable row. It does not disable it.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Makes the row a button.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger is for rows that destroy data.",
                ),
            ],
        },
        ApiPart {
            name: "ListLeading, ListTrailing and ListActions",
            note: "Made with new(). Actions are buttons next to the row, never inside it.",
            rows: &[api("child", &["impl IntoElement"], None, "Adds content.")],
        },
    ],
    donts: &[
        "Use it when people compare values across rows. Use Table.",
        "Put buttons in the trailing part of a clickable row.",
    ],
    dos: &[
        "Use ListActions for a second action on a clickable row.",
        "Say why a muted row is unavailable in its description.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/list/rows_from_data.rs"),
            text: "A row with a click or a link becomes a button or a link. The chevron says it opens something.",
            title: "Rows from data",
            tsx: include_str!("../../../../examples/list/rows_from_data.tsx"),
            view: rows_from_data::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/list/people.rs"),
            text: "Leading and trailing parts hold an avatar, a badge or a value.",
            title: "People",
            tsx: include_str!("../../../../examples/list/people.tsx"),
            view: |_, cx| stateless(people::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/list/actions_on_a_row.rs"),
            text: "A click on an action does not trigger the row.",
            title: "Actions on a row",
            tsx: include_str!("../../../../examples/list/actions_on_a_row.tsx"),
            view: actions_on_a_row::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/list/danger_and_muted_rows.rs"),
            text: "Danger is for rows that destroy data. Muted marks a row that is not available.",
            title: "Danger and muted rows",
            tsx: include_str!("../../../../examples/list/danger_and_muted_rows.tsx"),
            view: |_, cx| stateless(danger_and_muted_rows::example, cx),
        },
    ],
    instead: &[
        ("Table", "Compare, sort and select records."),
        ("DataList", "The fields of one record."),
        ("Tree", "Nested files or data."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next clickable row, then to each of its actions."),
        key(&["Enter", "Space"], "Opens the focused row."),
    ],
    mouse: &[],
    name: "list",
    playground: Some(playground::view),
    summary: "Full-width rows split by lines, each with a title, a description and leading and trailing parts.",
};
