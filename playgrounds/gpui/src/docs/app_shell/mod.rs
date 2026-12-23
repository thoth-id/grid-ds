#[path = "../../../../examples/app_shell/a_page_frame.rs"]
mod a_page_frame;
#[path = "../../../../examples/app_shell/collapsed_sidebar.rs"]
mod collapsed_sidebar;
#[path = "../../../../examples/app_shell/menu_on_a_phone.rs"]
mod menu_on_a_phone;
#[path = "../../../../examples/app_shell/on_a_phone.rs"]
mod on_a_phone;
mod playground;
#[path = "../../../../examples/app_shell/with_a_side_column.rs"]
mod with_a_side_column;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"AppShell::new(id)
    .sections(sections)
    .child(AppShellHeader::new())
    .child(AppShellFooter::new())
    .child(AppShellSearch::new())
    .child(AppShellActions::new())
    .child(AppShellContent::new())
    .child(AppShellAside::new())
    .child(AppShellTabBar::new())"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "AppShell",
            note: "Made with AppShell::new(id). It fills its parent.",
            rows: &[
                api(
                    "aside_breakpoint",
                    &["Pixels"],
                    Some("px(1200.0)"),
                    "Window width under which the aside stacks.",
                ),
                api(
                    "breadcrumb",
                    &["impl IntoIterator<Item = BreadcrumbItem>"],
                    None,
                    "Path in the top bar, hidden on a phone.",
                ),
                api(
                    "breakpoint",
                    &["Pixels"],
                    Some("px(800.0)"),
                    "Window width under which it is in phone mode.",
                ),
                api(
                    "child",
                    &["impl Into<AppShellPart>"],
                    None,
                    "Sets a part. The last of each kind counts.",
                ),
                api(
                    "collapsed",
                    &["bool"],
                    None,
                    "Controls the rail of icons. The phone menu is never collapsed. Your app saves it.",
                ),
                api(
                    "default_collapsed",
                    &["bool"],
                    Some("false"),
                    "Starts as a rail of icons.",
                ),
                api(
                    "height",
                    &["Pixels"],
                    None,
                    "Height of the shell. Without it, the height of the parent.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Main\""),
                    "Names the sidebar navigation.",
                ),
                api(
                    "menu_title",
                    &["impl Into<SharedString>"],
                    Some("\"Menu\""),
                    "Title of the sheet that holds the sidebar on a phone.",
                ),
                api(
                    "on_collapsed_change",
                    &["Fn(&bool, &mut Window, &mut App)"],
                    None,
                    "The button asks to collapse or expand.",
                ),
                api(
                    "sections",
                    &["impl IntoIterator<Item = SidebarSection>"],
                    None,
                    "The groups of the sidebar.",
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
            name: "AppShellAside",
            note: "Made with AppShellAside::new().",
            rows: &[
                api("child", &["impl IntoElement"], None, "Adds content."),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Side panel\""),
                    "Names the landmark.",
                ),
                api("width", &["Pixels"], Some("px(320.0)"), "Width of the column."),
            ],
        },
        ApiPart {
            name: "AppShellHeader, Footer, Search, Actions, Content and TabBar",
            note: "Made with new(). Header and Footer fill the sidebar, Search and Actions the top bar.",
            rows: &[api("child", &["impl IntoElement"], None, "Adds content.")],
        },
    ],
    donts: &[
        "Add a second sidebar or top bar inside the content.",
        "Use two tab bars.",
    ],
    dos: &[
        "Use one shell per app and change only its parts.",
        "Put a PageHeader first in the content.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_shell/a_page_frame.rs"),
            text: "A sidebar, a top bar and the page. Your app keeps the current item.",
            title: "A page frame",
            tsx: include_str!("../../../../examples/app_shell/a_page_frame.tsx"),
            view: a_page_frame::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_shell/with_a_side_column.rs"),
            text: "The column has its own scroll. In a window under 1200px it stacks under the content.",
            title: "With a side column",
            tsx: include_str!("../../../../examples/app_shell/with_a_side_column.tsx"),
            view: |_, cx| stateless(with_a_side_column::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_shell/on_a_phone.rs"),
            text: "With a tab bar part, the sidebar goes away and the bar sits at the bottom.",
            title: "On a phone",
            tsx: include_str!("../../../../examples/app_shell/on_a_phone.tsx"),
            view: on_a_phone::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_shell/menu_on_a_phone.rs"),
            text: "Without a tab bar part, a menu button opens the sidebar in a sheet.",
            title: "Menu on a phone",
            tsx: include_str!("../../../../examples/app_shell/menu_on_a_phone.tsx"),
            view: |_, cx| stateless(menu_on_a_phone::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_shell/collapsed_sidebar.rs"),
            text: "The sidebar as a rail of icons. The menu on a phone is never collapsed.",
            title: "Collapsed sidebar",
            tsx: include_str!("../../../../examples/app_shell/collapsed_sidebar.tsx"),
            view: |_, cx| stateless(collapsed_sidebar::example, cx),
        },
    ],
    instead: &[
        ("Sidebar", "The navigation column alone, in your own frame."),
        ("NavigationMenu", "The header of a site."),
        ("AppBar", "The top of a screen in a phone app."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Reaches \"Skip to content\" first, then the sidebar, the bar and the page.",
        ),
        key(&["Enter", "Space"], "Runs the focused item or opens the menu."),
        key(&["Esc"], "Closes the menu sheet."),
    ],
    mouse: &[],
    name: "app_shell",
    playground: Some(playground::view),
    summary: "The frame of an app: a sidebar, a top bar, a scrolling page and an optional side column.",
};
