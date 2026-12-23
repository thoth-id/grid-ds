#[path = "../../../../examples/sidebar/collapsed_rail.rs"]
mod collapsed_rail;
#[path = "../../../../examples/sidebar/header_and_footer.rs"]
mod header_and_footer;
#[path = "../../../../examples/sidebar/keyboard_shortcuts.rs"]
mod keyboard_shortcuts;
mod playground;
#[path = "../../../../examples/sidebar/sections_and_counts.rs"]
mod sections_and_counts;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"Sidebar::new(id)
    .sections(sections)
    .child(SidebarHeader::new().child(name))
    .child(SidebarFooter::new().child(user))"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Sidebar",
            note: "Made with Sidebar::new(id). It fills the height of its parent.",
            rows: &[
                api(
                    "child",
                    &["SidebarHeader", "SidebarFooter"],
                    None,
                    "Sets the part above or below the sections.",
                ),
                api(
                    "collapsed",
                    &["bool"],
                    None,
                    "Controls the rail of icons. Your app saves it.",
                ),
                api(
                    "default_collapsed",
                    &["bool"],
                    Some("false"),
                    "Starts as a rail of icons.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Main\""),
                    "Names the navigation for screen readers.",
                ),
                api(
                    "on_collapsed_change",
                    &["Fn(&bool, &mut Window, &mut App)"],
                    None,
                    "The button asks to collapse or expand.",
                ),
                api("section", &["SidebarSection"], None, "Adds a group."),
                api(
                    "sections",
                    &["impl IntoIterator<Item = SidebarSection>"],
                    None,
                    "Adds several groups.",
                ),
                api(
                    "show_collapse_toggle",
                    &["bool"],
                    Some("false"),
                    "Draws the button that collapses and expands it.",
                ),
            ],
        },
        ApiPart {
            name: "SidebarSection",
            note: "Made with SidebarSection::new().",
            rows: &[
                api("item", &["SidebarItem"], None, "Adds an item."),
                api(
                    "items",
                    &["impl IntoIterator<Item = SidebarItem>"],
                    None,
                    "Adds several items.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Muted title over the group.",
                ),
            ],
        },
        ApiPart {
            name: "SidebarItem",
            note: "Made with SidebarItem::new(id, label).",
            rows: &[
                api("active", &["bool"], Some("false"), "Marks the current page."),
                api(
                    "badge",
                    &["impl Into<SharedString>"],
                    None,
                    "A count or short word at the end.",
                ),
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Makes the item a link that opens in the browser.",
                ),
                api(
                    "icon",
                    &["IconName", "IconSource"],
                    None,
                    "Icon before the label. IconSource::node takes your own element.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Runs on click, Enter or Space.",
                ),
                api(
                    "shortcut",
                    &["impl Into<SharedString>"],
                    None,
                    "Keys such as G D, shown as a key cap. You bind them.",
                ),
            ],
        },
        ApiPart {
            name: "SidebarHeader and SidebarFooter",
            note: "Made with new().",
            rows: &[api("child", &["impl IntoElement"], None, "Adds content.")],
        },
    ],
    donts: &[
        "Nest more than one level.",
        "Keep it open on a phone. Put the sections in a Dialog there.",
    ],
    dos: &[
        "Mark the current page with active.",
        "Group long lists with section labels.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sidebar/header_and_footer.rs"),
            text: "The header and the footer stay in place while the items scroll.",
            title: "Header and footer",
            tsx: include_str!("../../../../examples/sidebar/header_and_footer.tsx"),
            view: header_and_footer::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sidebar/sections_and_counts.rs"),
            text: "Each section has a muted label. A badge shows a count.",
            title: "Sections and counts",
            tsx: include_str!("../../../../examples/sidebar/sections_and_counts.tsx"),
            view: |_, cx| stateless(sections_and_counts::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sidebar/keyboard_shortcuts.rs"),
            text: "shortcut only shows the keys. Your app binds them.",
            title: "Keyboard shortcuts",
            tsx: include_str!("../../../../examples/sidebar/keyboard_shortcuts.tsx"),
            view: |_, cx| stateless(keyboard_shortcuts::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sidebar/collapsed_rail.rs"),
            text: "Only the icons show. Hover or focus one to read its name.",
            title: "Collapsed rail",
            tsx: include_str!("../../../../examples/sidebar/collapsed_rail.tsx"),
            view: |_, cx| stateless(collapsed_rail::example, cx),
        },
    ],
    instead: &[
        ("AppShell", "The whole frame, which holds a Sidebar."),
        ("TabBar", "The main destinations on a phone."),
        ("Tabs", "Views within one page."),
        ("Tree", "Files and other nested data."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the items."),
        key(&["Enter", "Space"], "Runs the focused item."),
    ],
    mouse: &[],
    name: "sidebar",
    playground: Some(playground::view),
    summary: "The navigation column of an app, with sections, icons, counts, a header and a footer.",
};
