#[path = "../../../../examples/pagination/few_pages.rs"]
mod few_pages;
#[path = "../../../../examples/pagination/long_range.rs"]
mod long_range;
mod playground;
#[path = "../../../../examples/pagination/under_a_table.rs"]
mod under_a_table;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Pagination",
        note: "Made with Pagination::new(id). The app owns the page: there is no default_page as in React.",
        rows: &[
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Names the navigation. Defaults to the built-in text.",
            ),
            api(
                "next_label",
                &["impl Into<SharedString>"],
                None,
                "Name of the next button for screen readers.",
            ),
            api(
                "on_page_change",
                &["Fn(usize, &mut Window, &mut App)"],
                None,
                "Runs when the user picks another page.",
            ),
            api(
                "page",
                &["usize"],
                Some("1"),
                "The current page, counted from 1.",
            ),
            api(
                "page_count",
                &["usize"],
                Some("1"),
                "How many pages there are.",
            ),
            api(
                "previous_label",
                &["impl Into<SharedString>"],
                None,
                "Name of the previous button for screen readers.",
            ),
        ],
    }],
    donts: &["Use it for feeds. Load more as people scroll."],
    dos: &["Put it under the table it controls, aligned right."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pagination/few_pages.rs"),
            text: "Up to seven pages are all shown.",
            title: "Few pages",
            tsx: include_str!("../../../../examples/pagination/few_pages.tsx"),
            view: few_pages::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pagination/long_range.rs"),
            text: "With more than seven, the range collapses around the current page.",
            title: "Long range",
            tsx: include_str!("../../../../examples/pagination/long_range.tsx"),
            view: long_range::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/pagination/under_a_table.rs"),
            text: "Keep the page in your app and slice the rows.",
            title: "Under a table",
            tsx: include_str!("../../../../examples/pagination/under_a_table.tsx"),
            view: under_a_table::example,
        },
    ],
    instead: &[
        ("Table", "Thousands of rows that scroll, with virtual rows."),
        ("List", "Rows on a phone, loaded as people scroll."),
        ("Stepper", "Steps of a flow."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next button. Disabled ones are skipped."),
        key(&["Enter", "Space"], "Opens the focused page."),
    ],
    mouse: &[],
    name: "pagination",
    playground: Some(playground::view),
    summary: "Joined page buttons with previous and next. Long ranges collapse with an ellipsis.",
};
