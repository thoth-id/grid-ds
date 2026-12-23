use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, IconName, TabBar, TabBarItem};

/// Value, label, icon and its name in code of each destination.
const ITEMS: [(&str, &str, IconName, &str); 5] = [
    ("home", "Home", IconName::Home, "Home"),
    ("orders", "Orders", IconName::Inbox, "Inbox"),
    ("messages", "Messages", IconName::Mail, "Mail"),
    ("alerts", "Alerts", IconName::Notifications, "Notifications"),
    ("account", "Account", IconName::Person, "Person"),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    badge: bool,
    disabled: bool,
    items: usize,
}

const INITIAL: Values = Values {
    badge: true,
    disabled: false,
    items: 4,
};

struct Playground {
    selected: SharedString,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        selected: "home".into(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a tab bar with these values.
fn code(values: &Values) -> String {
    let items: String = ITEMS
        .iter()
        .take(values.items)
        .enumerate()
        .map(|(index, (value, label, _, icon))| {
            let mut calls = Vec::new();

            if values.badge && index == 1 {
                calls.push(".badge(3)");
            }

            if values.disabled && index == values.items - 1 {
                calls.push(".disabled(true)");
            }

            let item = format!("TabBarItem::new({value:?}, {label:?}, IconName::{icon})");
            let line = format!("{item}{}", calls.concat());

            if line.len() <= 68 {
                format!("\n        {line},")
            } else {
                let chain: String = calls
                    .iter()
                    .map(|call| format!("\n            {call}"))
                    .collect();

                format!("\n        {item}{chain},")
            }
        })
        .collect();
    let imports = playground::use_grid(&["IconName", "TabBar", "TabBarItem"]);

    format!(
        "{imports}\n\nTabBar::new(\"tabs\")\n    .items([{items}\n    ])\n    .value(\"home\")"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let items: Vec<_> = ITEMS
            .iter()
            .take(values.items)
            .enumerate()
            .map(|(index, (value, label, icon, _))| {
                let is_disabled = values.disabled && index == values.items - 1;
                let item = TabBarItem::new(*value, *label, *icon).disabled(is_disabled);

                if values.badge && index == 1 {
                    item.badge(3)
                } else {
                    item
                }
            })
            .collect();
        // A value with no enabled item would leave no tab that Tab can reach.
        let is_shown = ITEMS
            .iter()
            .take(values.items - usize::from(values.disabled))
            .any(|(value, ..)| *value == self.selected.as_ref());
        let selected = if is_shown {
            self.selected.clone()
        } else {
            "home".into()
        };
        let view = cx.entity();
        let bar = TabBar::new("playground-tabs")
            .items(items)
            .value(selected)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |playground, cx| {
                    playground.selected = value.clone();
                    cx.notify();
                })
            });
        let preview = div().flex().justify_center().w_full().child(
            div()
                .w_full()
                .max_w(px(420.0))
                .border_1()
                .border_color(cx.theme().colors.line)
                .child(bar),
        );
        let props = vec![
            playground::segmented(
                "items",
                &[("3", 3), ("4", 4), ("5", 5)],
                values.items,
                |view: &mut Self, value| view.values.items = value,
                cx,
            ),
            playground::switch(
                "badge",
                values.badge,
                false,
                |view: &mut Self, value| view.values.badge = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];

        playground::frame(
            "tab-bar-playground",
            preview,
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.selected = "home".into();
                view.values = INITIAL;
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
    fn the_last_of_the_shown_items_is_the_disabled_one() {
        let code = code(&Values {
            disabled: true,
            items: 5,
            ..INITIAL
        });

        assert_eq!(code.matches("TabBarItem::new(").count(), 5);
        assert!(code.contains(".badge(3)"));
        assert_eq!(code.matches(".disabled(true)").count(), 1);
        assert!(code.lines().all(|line| line.len() <= 80));
    }
}
