#[path = "../../../../examples/accordion/one_open_at_a_time.rs"]
mod one_open_at_a_time;
mod playground;
#[path = "../../../../examples/accordion/several_open.rs"]
mod several_open;
#[path = "../../../../examples/accordion/with_a_disabled_section.rs"]
mod with_a_disabled_section;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Accordion",
            note: "Made with Accordion::new(id). The app owns which sections are open.",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = AccordionItem>"],
                    None,
                    "Adds sections, in order.",
                ),
                api(
                    "multiple",
                    &["bool"],
                    Some("false"),
                    "Lets several sections stay open.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&[SharedString], &mut Window, &mut App)"],
                    None,
                    "Gets every open section, in the order they were opened.",
                ),
                api(
                    "value",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The open sections.",
                ),
            ],
        },
        ApiPart {
            name: "AccordionItem",
            note: "Made with AccordionItem::new(value, title, content).",
            rows: &[api(
                "disabled",
                &["bool"],
                Some("false"),
                "Dims the section and stops it from opening or closing.",
            )],
        },
    ],
    donts: &[
        "Hide information most people need. Show it.",
        "Nest an accordion inside another.",
    ],
    dos: &[
        "Use it for questions and optional settings.",
        "Write titles that say what is inside.",
    ],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/accordion/one_open_at_a_time.rs"),
            text: "By default, opening a section closes the one that was open.",
            title: "One open at a time",
            tsx: include_str!("../../../../examples/accordion/one_open_at_a_time.tsx"),
            view: one_open_at_a_time::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/accordion/several_open.rs"),
            text: "Use the multiple type when people compare the content of sections.",
            title: "Several open",
            tsx: include_str!("../../../../examples/accordion/several_open.tsx"),
            view: several_open::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/accordion/with_a_disabled_section.rs"),
            text: "A disabled section stays in place but does not open.",
            title: "With a disabled section",
            tsx: include_str!("../../../../examples/accordion/with_a_disabled_section.tsx"),
            view: with_a_disabled_section::example,
        },
    ],
    instead: &[
        ("Tabs", "A few views of equal weight, one at a time."),
        ("Card", "Content that everyone needs to see."),
        ("Tree", "Nested files or data."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next section title or to the controls inside an open section."),
        key(&["Enter", "Space"], "Opens or closes the section."),
    ],
    mouse: &[],
    name: "accordion",
    playground: Some(playground::view),
    summary: "A stack of sections that open and close, split by lines. One section can also stand alone.",
};
