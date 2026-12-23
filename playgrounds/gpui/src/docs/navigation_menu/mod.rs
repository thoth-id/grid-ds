#[path = "../../../../examples/navigation_menu/a_site_header.rs"]
mod a_site_header;
#[path = "../../../../examples/navigation_menu/controlled.rs"]
mod controlled;
mod playground;
#[path = "../../../../examples/navigation_menu/two_columns.rs"]
mod two_columns;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "NavigationMenu",
            note: "Made with NavigationMenu::new(id).",
            rows: &[
                api(
                    "default_value",
                    &["impl Into<SharedString>"],
                    None,
                    "Panel that starts open.",
                ),
                api(
                    "items",
                    &["impl IntoIterator<Item = NavigationItem>"],
                    None,
                    "Adds items to the bar.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the navigation.",
                ),
                api(
                    "on_value_change",
                    &["Fn(Option<SharedString>, &mut Window, &mut App)"],
                    None,
                    "The user opens, switches or closes a panel.",
                ),
                api(
                    "value",
                    &["Option<SharedString>"],
                    None,
                    "The app keeps the open panel. None closes all.",
                ),
            ],
        },
        ApiPart {
            name: "NavigationItem",
            note: "Made with NavigationItem::new(label).",
            rows: &[
                api(
                    "active",
                    &["bool"],
                    Some("false"),
                    "Marks a plain link as the current page.",
                ),
                api(
                    "align",
                    &["Align"],
                    Some("Align::Start"),
                    "Side of the item the panel lines up with.",
                ),
                api(
                    "columns",
                    &["usize"],
                    Some("2 for more than 3 links"),
                    "Columns of the panel, 1 or 2.",
                ),
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Address a plain link opens.",
                ),
                api(
                    "links",
                    &["impl IntoIterator<Item = NavigationLink>"],
                    None,
                    "With links the item opens a panel.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Click on a plain link.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    Some("the index"),
                    "Stable id of the item.",
                ),
            ],
        },
        ApiPart {
            name: "NavigationLink",
            note: "Made with NavigationLink::new(label).",
            rows: &[
                api("active", &["bool"], Some("false"), "Marks the current page."),
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "Muted line under the title.",
                ),
                api("href", &["impl Into<SharedString>"], None, "Address it opens."),
                api("icon", &["IconName"], None, "Icon before the text."),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the link is followed.",
                ),
            ],
        },
    ],
    donts: &[
        "Put actions such as Delete in it.",
        "Nest a panel inside another panel.",
    ],
    dos: &[
        "Give every link a place to go.",
        "Use align end for an item near the right edge.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/navigation_menu/a_site_header.rs"),
            text: "Items with links open a panel on hover or click. The others are plain links.",
            title: "A site header",
            tsx: include_str!("../../../../examples/navigation_menu/a_site_header.tsx"),
            view: a_site_header::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/navigation_menu/two_columns.rs"),
            text: "A long list of links splits into two columns. The current page is marked.",
            title: "Two columns",
            tsx: include_str!("../../../../examples/navigation_menu/two_columns.tsx"),
            view: |_, cx| stateless(two_columns::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/navigation_menu/controlled.rs"),
            text: "Your app keeps the value of the open panel.",
            title: "Controlled",
            tsx: include_str!("../../../../examples/navigation_menu/controlled.tsx"),
            view: controlled::example,
        },
    ],
    instead: &[
        ("Sidebar", "The navigation of an app."),
        ("Menubar", "Menus of commands in a desktop style app."),
        ("Tabs", "Views of the same page."),
    ],
    keyboard: &[
        key(&["Left", "Right"], "Moves between the items of the bar."),
        key(
            &["Home", "End"],
            "Goes to the first or last item, or link in a panel.",
        ),
        key(&["Enter", "Space"], "Opens or closes the panel of an item."),
        key(&["Down"], "Opens the panel and highlights its first link."),
        key(
            &["Up", "Down", "Left", "Right"],
            "Moves the highlight in a panel.",
        ),
        key(&["Enter", "Space"], "Follows the highlighted link."),
        key(&["Tab"], "Closes the panel and moves on."),
        key(&["Esc"], "Closes the panel and returns to its item."),
    ],
    mouse: &[],
    name: "navigation_menu",
    playground: Some(playground::view),
    summary: "The top bar of a site, where an item opens a panel of links.",
};
