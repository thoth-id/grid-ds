use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{LogEntry, LogView, Tone};

const ENTRIES: [(&str, &str, &str, Tone); 4] = [
    ("1", "Deploy started", "09:12:01", Tone::Info),
    ("2", "Installed 214 packages in 8.2s", "09:12:14", Tone::Neutral),
    ("3", "Peer dependency is out of date", "09:12:15", Tone::Warning),
    ("4", "Health check returned 503", "09:13:20", Tone::Danger),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    follow: bool,
    show_filter: bool,
    show_time: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            follow: true,
            show_filter: false,
            show_time: true,
        }
    }
}

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a log with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = ENTRIES
        .into_iter()
        .map(|(id, text, time, tone)| {
            let tone = if tone == Tone::Neutral {
                String::new()
            } else {
                format!("\n        .tone(Tone::{tone:?})")
            };

            format!("    LogEntry::new({id:?}, {text:?})\n        .time({time:?}){tone},\n")
        })
        .collect();
    let mut calls = String::from("\n    .entries(entries)\n    .height(px(240.0))");

    if !values.follow {
        calls.push_str("\n    .follow(false)");
    }

    if values.show_filter {
        calls.push_str("\n    .show_filter(true)");
    }

    if !values.show_time {
        calls.push_str("\n    .show_time(false)");
    }

    let imports = playground::use_grid(&["LogEntry", "LogView", "Tone"]);

    format!(
        r#"use gpui::px;
{imports}

let entries = vec![
{rows}];

LogView::new("log"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let entries: Vec<LogEntry> = ENTRIES
            .into_iter()
            .map(|(id, text, time, tone)| LogEntry::new(id, text).time(time).tone(tone))
            .collect();
        let log = LogView::new("playground-log")
            .entries(entries)
            .height(px(240.0))
            .follow(values.follow)
            .show_filter(values.show_filter)
            .show_time(values.show_time);
        let props = vec![
            playground::switch(
                "follow",
                values.follow,
                false,
                |view: &mut Self, value| view.values.follow = value,
                cx,
            ),
            playground::switch(
                "show_filter",
                values.show_filter,
                false,
                |view: &mut Self, value| view.values.show_filter = value,
                cx,
            ),
            playground::switch(
                "show_time",
                values.show_time,
                false,
                |view: &mut Self, value| view.values.show_time = value,
                cx,
            ),
        ];

        playground::frame(
            "log-view-playground",
            div().w_full().child(log),
            props,
            Vec::new(),
            values != Values::default(),
            |view: &mut Self, _, _| view.values = Values::default(),
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values::default());

        assert!(!code.contains(".follow("));
        assert!(!code.contains(".show_filter("));
        assert!(!code.contains(".show_time("));
        assert!(code.contains(".tone(Tone::Warning)"));
    }

    #[test]
    fn changed_values_are_written() {
        let code = code(&Values {
            follow: false,
            show_filter: true,
            show_time: false,
        });

        assert!(code.contains(".follow(false)"));
        assert!(code.contains(".show_filter(true)"));
        assert!(code.contains(".show_time(false)"));
    }
}
