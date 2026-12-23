#[path = "../../../../examples/log_view/a_live_stream.rs"]
mod a_live_stream;
#[path = "../../../../examples/log_view/levels_and_filter.rs"]
mod levels_and_filter;
mod playground;
#[path = "../../../../examples/log_view/your_own_level_names.rs"]
mod your_own_level_names;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "LogView",
            note: "Made with LogView::new(id). Only the lines in view are drawn.",
            rows: &[
                api("entries", &["impl Into<Rc<[LogEntry]>>"], None, "The lines, oldest first."),
                api("filter", &["LogFilter"], None, "Sets the filter, when the app owns it."),
                api("follow", &["bool"], Some("true"), "Stays on the newest line unless the reader scrolled up."),
                api("height", &["Pixels"], Some("320px"), "Height of the whole view."),
                api("label", &["impl Into<SharedString>"], Some("\"Log\""), "Accessible name."),
                api("on_filter_change", &["Fn(LogFilter, &mut Window, &mut App)"], None, "The filter was changed."),
                api("on_follow_change", &["Fn(bool, &mut Window, &mut App)"], None, "The view stopped or resumed following."),
                api("show_filter", &["bool"], Some("false"), "Shows the level filter."),
                api("show_time", &["bool"], Some("any time set"), "Shows the time column."),
            ],
        },
        ApiPart {
            name: "LogEntry",
            note: "Made with LogEntry::new(id, text).",
            rows: &[
                api("clock", &["u32"], None, "Time as HH:MM:SS, from seconds since midnight."),
                api("level", &["impl Into<SharedString>"], Some("from tone"), "Label of the level column."),
                api("time", &["impl Into<SharedString>"], None, "Time as written."),
                api("tone", &["Tone"], Some("Tone::Neutral"), "Warning and Danger also tint the row."),
            ],
        },
    ],
    donts: &["Use it for records people sort or compare. Use Table."],
    dos: &["Keep the last few thousand lines and drop the oldest.", "Keep the entries in an Rc<[LogEntry]> so they are not copied each frame."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/log_view/levels_and_filter.rs"),
            text: "Warnings and errors tint the row. The filter shows all, warnings or errors.",
            title: "Levels and filter",
            tsx: include_str!("../../../../examples/log_view/levels_and_filter.tsx"),
            view: |_, cx| stateless(levels_and_filter::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/log_view/a_live_stream.rs"),
            text: "Press Start, then scroll up: the view stays put and offers to go to the end.",
            title: "A live stream",
            tsx: include_str!("../../../../examples/log_view/a_live_stream.tsx"),
            view: a_live_stream::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/log_view/your_own_level_names.rs"),
            text: "level replaces the word of the tone. follow off never scrolls by itself.",
            title: "Your own level names",
            tsx: include_str!("../../../../examples/log_view/your_own_level_names.tsx"),
            view: |_, cx| stateless(your_own_level_names::example, cx),
        },
    ],
    instead: &[
        ("Table", "Records to sort, select and compare."),
        ("Timeline", "A few dated events with titles."),
        ("CodeBlock", "Text that does not grow."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the filter, the log and the go to end button."),
        key(&["Up", "Down"], "Scrolls the focused log."),
        key(&["PageUp", "PageDown"], "Scrolls one page."),
        key(&["Home", "End"], "Goes to the first or the last line, or filter."),
        key(&["Left", "Right", "Up", "Down"], "On the filter, chooses the previous or next one."),
        key(&["Enter", "Space"], "Presses the go to end button."),
    ],
    mouse: &[],
    name: "log_view",
    playground: Some(playground::view),
    summary: "A read-only stream of log lines with times, levels and follow to the end.",
};
