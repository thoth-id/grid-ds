use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{IconName, Timeline, TimelineItem, TimelineStatus};

const HISTORY: [(&str, &str, IconName, Option<TimelineStatus>); 4] = [
    (
        "Order on its way",
        "14 Nov, 08:42",
        IconName::LocalShipping,
        Some(TimelineStatus::Current),
    ),
    (
        "Payment confirmed",
        "13 Nov, 16:05",
        IconName::Check,
        Some(TimelineStatus::Success),
    ),
    ("Address changed", "13 Nov, 15:40", IconName::Edit, None),
    ("Order created", "13 Nov, 15:32", IconName::Add, None),
];

const MAXIMUMS: &[(&str, Option<usize>)] = &[("not set", None), ("2", Some(2)), ("3", Some(3))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    compact: bool,
    icons: bool,
    max_items: Option<usize>,
    status: bool,
}

const INITIAL: Values = Values {
    compact: false,
    icons: true,
    max_items: None,
    status: true,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a history with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Timeline", "TimelineItem"];
    let mut items = String::new();

    if values.icons {
        names.insert(0, "IconName");
    }

    if values.status {
        names.push("TimelineStatus");
    }

    for (title, time, icon, status) in HISTORY {
        items.push_str(&format!(
            "        TimelineItem::new({title:?})\n            .time({time:?})"
        ));

        if values.icons {
            items.push_str(&format!("\n            .icon(IconName::{icon:?})"));
        }

        if let Some(status) = status.filter(|_| values.status) {
            items.push_str(&format!(
                "\n            .status(TimelineStatus::{status:?})"
            ));
        }

        items.push_str(",\n");
    }

    let mut calls = String::from("\n    .label(\"Order history\")");

    if values.compact {
        calls.push_str("\n    .compact(true)");
    }

    if let Some(max_items) = values.max_items {
        calls.push_str(&format!("\n    .max_items({max_items})"));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nTimeline::new(\"order\"){calls}\n    .items([\n{items}    ])")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let items = HISTORY.map(|(title, time, icon, status)| {
            let mut item = TimelineItem::new(title).time(time);

            if values.icons {
                item = item.icon(icon);
            }

            if let Some(status) = status.filter(|_| values.status) {
                item = item.status(status);
            }

            item
        });
        let mut timeline = Timeline::new("playground-timeline")
            .label("Order history")
            .compact(values.compact)
            .items(items);

        if let Some(max_items) = values.max_items {
            timeline = timeline.max_items(max_items);
        }

        let props = vec![
            playground::switch(
                "compact",
                values.compact,
                false,
                |view: &mut Self, value| view.values.compact = value,
                cx,
            ),
            playground::segmented(
                "maxItems",
                MAXIMUMS,
                values.max_items,
                |view: &mut Self, value| view.values.max_items = value,
                cx,
            ),
            playground::switch(
                "status",
                values.status,
                false,
                |view: &mut Self, value| view.values.status = value,
                cx,
            ),
            playground::switch(
                "icons",
                values.icons,
                false,
                |view: &mut Self, value| view.values.icons = value,
                cx,
            ),
        ];

        playground::frame(
            "timeline-playground",
            div().w_full().max_w(px(420.0)).child(timeline),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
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
        let code = code(&INITIAL);

        assert!(code.starts_with(
            "use grid_gpui::{IconName, Timeline, TimelineItem, TimelineStatus};"
        ));
        assert!(!code.contains(".compact("));
        assert!(!code.contains(".max_items("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            compact: true,
            icons: false,
            max_items: Some(2),
            status: false,
        });

        assert!(code.starts_with("use grid_gpui::{Timeline, TimelineItem};"));
        assert!(code.contains(".compact(true)"));
        assert!(code.contains(".max_items(2)"));
        assert!(!code.contains(".icon("));
        assert!(!code.contains(".status("));
    }
}
