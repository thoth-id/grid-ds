#[path = "../../../../examples/tab_bar/a_disabled_item.rs"]
mod a_disabled_item;
#[path = "../../../../examples/tab_bar/main_destinations.rs"]
mod main_destinations;
mod playground;
#[path = "../../../../examples/tab_bar/with_badges.rs"]
mod with_badges;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "TabBar",
            note: "Made with TabBar::new(id). It sits where you put it, at the bottom of your screen.",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = TabBarItem>"],
                    None,
                    "Adds up to 5 destinations. Extra ones are dropped.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Main navigation\""),
                    "Names the navigation.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "The user chooses a destination.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    None,
                    "Value of the current destination.",
                ),
            ],
        },
        ApiPart {
            name: "TabBarItem",
            note: "Made with TabBarItem::new(value, label, icon). The icon is an IconName, or your own element with IconSource::node.",
            rows: &[
                api(
                    "badge",
                    &["usize"],
                    None,
                    "Count over the icon. Above 99 it reads 99+.",
                ),
                api(
                    "badge_label",
                    &["impl Into<SharedString>"],
                    None,
                    "What the count means, read after the label.",
                ),
                api("disabled", &["bool"], Some("false"), "Shown, but skipped."),
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Address it opens.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Click on the item.",
                ),
            ],
        },
    ],
    donts: &[
        "Put actions such as New order in it.",
        "Disable the current destination.",
    ],
    dos: &[
        "Use it for 3 to 5 main destinations.",
        "Keep each label to one word.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tab_bar/main_destinations.rs"),
            text: "The bar at the bottom of a phone screen. The chosen item is the current page.",
            title: "Main destinations",
            tsx: include_str!("../../../../examples/tab_bar/main_destinations.tsx"),
            view: main_destinations::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tab_bar/with_badges.rs"),
            text: "A badge counts what is new. badge_label says what it counts.",
            title: "With badges",
            tsx: include_str!("../../../../examples/tab_bar/with_badges.tsx"),
            view: with_badges::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tab_bar/a_disabled_item.rs"),
            text: "A destination that is not available yet keeps its place.",
            title: "A disabled item",
            tsx: include_str!("../../../../examples/tab_bar/a_disabled_item.tsx"),
            view: a_disabled_item::example,
        },
    ],
    instead: &[
        ("Sidebar", "Navigation on a wide screen."),
        ("Tabs", "Views of one page."),
        ("AppShell", "A frame that switches from a sidebar to this bar."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters the bar on the current item, or the first one when there is none, and leaves it."),
        key(&["Left", "Right"], "Moves the focus between the items."),
        key(&["Home", "End"], "Goes to the first or last item."),
        key(&["Enter", "Space"], "Chooses the focused item."),
    ],
    mouse: &[],
    name: "tab_bar",
    playground: Some(playground::view),
    summary: "The main navigation of a phone app, at the bottom of the screen.",
};
