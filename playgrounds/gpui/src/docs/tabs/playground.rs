use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{TabItem, Tabs};

const TABS: [(&str, &str, usize, &str); 4] = [
    ("overview", "Overview", 0, "Three tasks are due this week."),
    ("tasks", "Tasks", 12, "Twelve open tasks."),
    ("files", "Files", 4, "Four files."),
    ("billing", "Billing", 0, ""),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    counts: bool,
    disabled: bool,
    panels: bool,
}

const INITIAL: Values = Values {
    counts: true,
    disabled: true,
    panels: true,
};

struct Playground {
    tab: SharedString,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        tab: TABS[0].0.into(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of tabs with these values.
fn code(values: &Values) -> String {
    let items: String = TABS
        .iter()
        .map(|&(value, label, count, content)| {
            let mut item = format!("        TabItem::new({value:?}, {label:?})");

            if values.counts && count > 0 {
                item.push_str(&format!(".count({count})"));
            }

            if values.disabled && value == "billing" {
                item.push_str(".disabled(true)");
            }

            if values.panels && !content.is_empty() {
                item.push_str(&format!("\n            .content({content:?})"));
            }

            item.push_str(",\n");
            item
        })
        .collect();
    let imports = playground::use_grid(&["TabItem", "Tabs"]);

    format!(
        r#"{imports}

Tabs::new("project")
    .label("Project")
    .items([
{items}    ])
    .value(tab)
    .on_value_change(|_value, _window, _cx| {{
        // Store the value in your view.
    }})"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let items = TABS.map(|(value, label, count, content)| {
            let mut item = TabItem::new(value, label);

            if values.counts && count > 0 {
                item = item.count(count);
            }

            if values.disabled && value == "billing" {
                item = item.disabled(true);
            }

            if values.panels && !content.is_empty() {
                item = item.content(content);
            }

            item
        });
        let tabs = Tabs::new("playground-tabs")
            .label("Project")
            .items(items)
            .value(self.tab.clone())
            .on_value_change(move |tab, _, cx| {
                view.update(cx, |view, cx| {
                    view.tab = tab.clone();
                    cx.notify();
                })
            });
        let props = vec![
            playground::switch(
                "counts",
                values.counts,
                false,
                |view: &mut Self, value| view.values.counts = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::switch(
                "panels",
                values.panels,
                false,
                |view: &mut Self, value| view.values.panels = value,
                cx,
            ),
        ];

        playground::frame(
            "tabs-playground",
            div().w_full().max_w(px(420.0)).child(tabs),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.tab = TABS[0].0.into();
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn switched_off_values_are_left_out_of_the_code() {
        let code = code(&Values {
            counts: false,
            disabled: false,
            panels: false,
        });

        assert!(code.starts_with("use grid_gpui::{TabItem, Tabs};"));
        assert!(!code.contains(".count("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".content("));
    }

    #[test]
    fn switched_on_values_are_written() {
        let code = code(&INITIAL);

        assert!(code.contains("TabItem::new(\"tasks\", \"Tasks\").count(12)"));
        assert!(code.contains(".disabled(true)"));
        assert!(code.contains(".content(\"Four files.\")"));
    }
}
