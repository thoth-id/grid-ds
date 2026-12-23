#[path = "../../../../examples/breadcrumb/a_deep_path.rs"]
mod a_deep_path;
#[path = "../../../../examples/breadcrumb/following_a_click.rs"]
mod following_a_click;
#[path = "../../../../examples/breadcrumb/with_icons.rs"]
mod with_icons;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Breadcrumb",
            note: "Made with Breadcrumb::new(id).",
            rows: &[
                api(
                    "item",
                    &["BreadcrumbItem"],
                    None,
                    "Adds a step. The last one is the current page.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Breadcrumb\""),
                    "Names the navigation for screen readers.",
                ),
            ],
        },
        ApiPart {
            name: "BreadcrumbItem",
            note: "Made with BreadcrumbItem::new(label). Without href or on_click it is not a link.",
            rows: &[
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Opens the address in the browser on click.",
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
                    "Runs on click. The last item ignores it, and href.",
                ),
            ],
        },
    ],
    donts: &[
        "Repeat the page title right under it.",
        "Use it for the steps of a flow.",
    ],
    dos: &[
        "Use it from the third level of depth.",
        "Keep each label short.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/breadcrumb/following_a_click.rs"),
            text: "Every level but the last is a link.",
            title: "Following a click",
            tsx: include_str!("../../../../examples/breadcrumb/following_a_click.tsx"),
            view: following_a_click::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/breadcrumb/a_deep_path.rs"),
            text: "A long path wraps to the next line. label renames the navigation.",
            title: "A deep path",
            tsx: include_str!("../../../../examples/breadcrumb/a_deep_path.tsx"),
            view: |_, cx| stateless(a_deep_path::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/breadcrumb/with_icons.rs"),
            text: "An icon before a label, by name or your own.",
            title: "With icons",
            tsx: include_str!("../../../../examples/breadcrumb/with_icons.tsx"),
            view: |_, cx| stateless(with_icons::example, cx),
        },
    ],
    instead: &[
        ("Tabs", "Sections at the same level."),
        ("Stepper", "The steps of a flow."),
        ("PageHeader", "The path together with the title of a page."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves between the links."),
        key(&["Enter", "Space"], "Follows the focused link."),
    ],
    mouse: &[],
    name: "breadcrumb",
    playground: Some(playground::view),
    summary: "The path from the top of the app to the current page, separated by slashes.",
};
