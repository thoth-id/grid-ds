#[path = "../../../../examples/prose/article_page.rs"]
mod article_page;
#[path = "../../../../examples/prose/in_a_chat_bubble.rs"]
mod in_a_chat_bubble;
mod playground;
#[path = "../../../../examples/prose/table_and_code.rs"]
mod table_and_code;
#[path = "../../../../examples/prose/weekly_summary.rs"]
mod weekly_summary;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Prose",
            note: "Made with Prose::new(id). Blocks keep the order they were added in. A wide table does not scroll.",
            rows: &[
                api("size", &["Size"], Some("Size::Md"), "Steps the text and the gap down or up."),
                api("h1, h2, h3, h4", &["impl Into<Inline>"], None, "Adds a heading."),
                api("p", &["impl Into<Inline>"], None, "Adds a paragraph."),
                api(
                    "ul, ol",
                    &["impl IntoIterator<Item = impl Into<ProseItem>>"],
                    None,
                    "Adds a bulleted or numbered list.",
                ),
                api("quote", &["impl Into<Inline>"], None, "Adds a quote."),
                api(
                    "pre",
                    &["impl Into<SharedString>"],
                    None,
                    "Adds lines of code with no title or Copy button.",
                ),
                api("table", &["ProseTable"], None, "Adds a table."),
                api(
                    "image",
                    &["impl Into<ImageSource>", "impl Into<SharedString>"],
                    None,
                    "Adds an image and its alt text.",
                ),
                api("rule", &[], None, "Adds a line."),
                api("child", &["impl IntoElement"], None, "Adds any element, such as a CodeBlock."),
            ],
        },
        ApiPart {
            name: "Inline",
            note: "Made with Inline::new(), or from a &str or String.",
            rows: &[
                api(
                    "text, strong, emphasis, code",
                    &["impl Into<SharedString>"],
                    None,
                    "Adds words in that style.",
                ),
                api(
                    "link",
                    &["impl Into<SharedString>", "impl Into<SharedString>"],
                    None,
                    "Adds a link: text and address.",
                ),
            ],
        },
        ApiPart {
            name: "ProseItem",
            note: "Made with ProseItem::new(inline).",
            rows: &[
                api(
                    "ul, ol",
                    &["impl IntoIterator<Item = impl Into<ProseItem>>"],
                    None,
                    "Sets a list under the item.",
                ),
            ],
        },
        ApiPart {
            name: "ProseTable",
            note: "Made with ProseTable::new(header).",
            rows: &[
                api("row", &["impl IntoIterator<Item = impl Into<Inline>>"], None, "Adds a row."),
            ],
        },
    ],
    donts: &[
        "Use it for UI text. Use the Typography classes or components.",
    ],
    dos: &[
        "Map each node of your parser to a method of Prose.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/prose/weekly_summary.rs"),
            text: "Headings, paragraphs, nested lists and a quote, at the default size.",
            title: "Weekly summary",
            tsx: include_str!("../../../../examples/prose/weekly_summary.tsx"),
            view: |_, cx| stateless(weekly_summary::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/prose/in_a_chat_bubble.rs"),
            text: "The sm size is for chat bubbles and side panels.",
            title: "In a chat bubble",
            tsx: include_str!("../../../../examples/prose/in_a_chat_bubble.tsx"),
            view: |_, cx| stateless(in_a_chat_bubble::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/prose/table_and_code.rs"),
            text: "Tables, rules and a CodeBlock, which keeps its own look.",
            title: "Table and code",
            tsx: include_str!("../../../../examples/prose/table_and_code.tsx"),
            view: |_, cx| stateless(table_and_code::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/prose/article_page.rs"),
            text: "The lg size is for article pages.",
            title: "Article page",
            tsx: include_str!("../../../../examples/prose/article_page.tsx"),
            view: |_, cx| stateless(article_page::example, cx),
        },
    ],
    instead: &[
        ("Typography", "UI text and one-off headings."),
        ("CodeBlock", "Code on its own, with a Copy button."),
        ("DataList", "The fields of one record."),
        ("Table", "Records to sort or select."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the links."),
        key(&["Enter", "Space"], "Opens the focused link."),
    ],
    mouse: &[],
    name: "prose",
    playground: Some(playground::view),
    summary: "Styles rich text that the app renders from markdown, a CMS or MDX.",
};
