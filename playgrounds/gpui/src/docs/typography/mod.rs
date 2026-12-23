#[path = "../../../../examples/typography/display_for_sites.rs"]
mod display_for_sites;
#[path = "../../../../examples/typography/headings_and_text.rs"]
mod headings_and_text;
#[path = "../../../../examples/typography/inline_styles.rs"]
mod inline_styles;
mod playground;
#[path = "../../../../examples/typography/quote_and_code_block.rs"]
mod quote_and_code_block;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Text styles",
            note: "Set with .text_style(tokens::TEXT_H1) from StyledExt. Muted text uses colors.ink_muted.",
            rows: &[
                api("TEXT_DISPLAY", &["TextToken"], None, "Very large heading, for sites only."),
                api("TEXT_H1, TEXT_H2, TEXT_H3", &["TextToken"], None, "Headings."),
                api(
                    "TEXT_BODY_LG",
                    &["TextToken"],
                    None,
                    "Text on sites and in the App variant.",
                ),
                api(
                    "TEXT_BODY, TEXT_LABEL, TEXT_CAPTION",
                    &["TextToken"],
                    None,
                    "Body text, labels and small notes.",
                ),
                api("TEXT_NUMERIC", &["TextToken"], None, "Mono figures."),
            ],
        },
        ApiPart {
            name: "Link",
            note: "Made with Link::new(id, text).",
            rows: &[
                api(
                    "href",
                    &["impl Into<SharedString>"],
                    None,
                    "Address that opens in the browser.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Runs on click, Enter or Space.",
                ),
            ],
        },
        ApiPart {
            name: "Code, Kbd, Quote and Shortcut",
            note: "Made with new(text). Shortcut draws one Kbd per key. A block of code is CodeBlock or Prose::pre.",
            rows: &[],
        },
    ],
    donts: &[
        "Use colour or italics for emphasis in headings.",
    ],
    dos: &[
        "Use one h1 per page.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/typography/headings_and_text.rs"),
            text: "Three heading levels, body text and muted text.",
            title: "Headings and text",
            tsx: include_str!("../../../../examples/typography/headings_and_text.tsx"),
            view: |_, cx| stateless(headings_and_text::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/typography/inline_styles.rs"),
            text: "A link, code and keys inside a sentence.",
            title: "Inline styles",
            tsx: include_str!("../../../../examples/typography/inline_styles.tsx"),
            view: |_, cx| stateless(inline_styles::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/typography/quote_and_code_block.rs"),
            text: "A quoted passage and a block of code.",
            title: "Quote and code block",
            tsx: include_str!("../../../../examples/typography/quote_and_code_block.tsx"),
            view: |_, cx| stateless(quote_and_code_block::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/typography/display_for_sites.rs"),
            text: "The largest heading, for site pages only.",
            title: "Display for sites",
            tsx: include_str!("../../../../examples/typography/display_for_sites.tsx"),
            view: |_, cx| stateless(display_for_sites::example, cx),
        },
    ],
    instead: &[
        ("Prose", "Rich text from markdown or a CMS."),
        ("CodeBlock", "Code with a Copy button."),
        ("PageHeader", "The title of a page with its actions."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the links."),
        key(&["Enter", "Space"], "Opens the focused link."),
    ],
    mouse: &[],
    name: "typography",
    playground: Some(playground::view),
    summary: "Text styles for headings, body text, links, code, keys and quotes.",
};
