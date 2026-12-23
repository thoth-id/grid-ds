#[path = "../../../../examples/tabs/as_page_navigation.rs"]
mod as_page_navigation;
#[path = "../../../../examples/tabs/counts_and_disabled_tabs.rs"]
mod counts_and_disabled_tabs;
mod playground;
#[path = "../../../../examples/tabs/with_panels.rs"]
mod with_panels;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Tabs",
            note: "Made with Tabs::new(id). The app owns the value: without one no panel is shown.",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = TabItem>"],
                    None,
                    "Adds tabs, in order.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the tab list for screen readers.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "Runs when the user chooses a tab.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    None,
                    "The chosen tab.",
                ),
            ],
        },
        ApiPart {
            name: "TabItem",
            note: "Made with TabItem::new(value, label).",
            rows: &[
                api(
                    "content",
                    &["impl IntoElement"],
                    None,
                    "The panel under the tabs. Leave it out to draw it yourself.",
                ),
                api(
                    "count",
                    &["usize"],
                    None,
                    "A number after the label, such as open tasks.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims the tab and skips it.",
                ),
            ],
        },
    ],
    donts: &[
        "Use more than about six tabs. Use a sidebar.",
        "Use tabs for steps that happen in order.",
    ],
    dos: &["Keep labels to one or two words."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tabs/with_panels.rs"),
            text: "Give each item its content and the tabs show the panel of the chosen one.",
            title: "With panels",
            tsx: include_str!("../../../../examples/tabs/with_panels.tsx"),
            view: with_panels::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tabs/counts_and_disabled_tabs.rs"),
            text: "A count tells how much is in a tab. A disabled tab cannot be chosen.",
            title: "Counts and disabled tabs",
            tsx: include_str!("../../../../examples/tabs/counts_and_disabled_tabs.tsx"),
            view: counts_and_disabled_tabs::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tabs/as_page_navigation.rs"),
            text: "Leave content out, keep the value in your app and draw the page yourself.",
            title: "As page navigation",
            tsx: include_str!("../../../../examples/tabs/as_page_navigation.tsx"),
            view: as_page_navigation::example,
        },
    ],
    instead: &[
        ("SegmentedControl", "Switch the view of the same data."),
        ("Sidebar", "The destinations of an app."),
        ("Stepper", "Steps that happen in order."),
        ("Accordion", "Sections that may be open together."),
    ],
    keyboard: &[
        key(&["Right", "Down"], "Chooses the next tab, back to the first after the last."),
        key(&["Left", "Up"], "Chooses the previous tab."),
        key(&["Home"], "Chooses the first tab."),
        key(&["End"], "Chooses the last tab."),
        key(&["Tab"], "Moves from the chosen tab to the panel."),
    ],
    mouse: &[],
    name: "tabs",
    playground: Some(playground::view),
    summary: "Switches between the panels of one page. The chosen tab has a 2px underline.",
};
