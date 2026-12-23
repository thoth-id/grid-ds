use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActionTone, IconName, List, ListRow};

const ROWS: [(&str, &str, &str, IconName); 3] = [
    (
        "profile",
        "Profile",
        "Your name, photo and contact details.",
        IconName::Person,
    ),
    (
        "notifications",
        "Notifications",
        "Choose which emails you get about orders, refunds and tickets.",
        IconName::Notifications,
    ),
    (
        "wipe",
        "Delete all data",
        "Removes every order and customer.",
        IconName::Delete,
    ),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    chevron: bool,
    danger: bool,
    description: bool,
    icon: bool,
    wrap: bool,
}

const INITIAL: Values = Values {
    chevron: true,
    danger: true,
    description: true,
    icon: true,
    wrap: false,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

fn is_danger(values: &Values, id: &str) -> bool {
    values.danger && id == "wipe"
}

/// Returns the code of a list with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = ROWS
        .iter()
        .map(|&(id, title, description, icon)| {
            let mut row = format!("        ListRow::new({id:?}, {title:?})");

            if values.description {
                row.push_str(&format!("\n            .description({description:?})"));
            }

            if values.icon {
                row.push_str(&format!("\n            .icon(IconName::{icon:?})"));
            }

            if values.chevron {
                row.push_str("\n            .chevron(true)\n            .on_click(|_, _, _| {})");
            }

            if is_danger(values, id) {
                row.push_str("\n            .tone(ActionTone::Danger)");
            }

            row.push_str(",\n");
            row
        })
        .collect();
    let mut names = Vec::new();

    if values.danger {
        names.push("ActionTone");
    }

    if values.icon {
        names.push("IconName");
    }

    names.extend(["List", "ListRow"]);

    let imports = playground::use_grid(&names);
    let wrap = if values.wrap && values.description {
        "\n    .wrap(true)"
    } else {
        ""
    };

    format!(
        "{imports}\n\nList::new(\"settings\")\n    .label(\"Settings\"){wrap}\n    .children([\n{rows}    ])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let rows = ROWS.map(|(id, title, description, icon)| {
            let mut row = ListRow::new(id, title).chevron(values.chevron);

            if values.description {
                row = row.description(description);
            }

            if values.icon {
                row = row.icon(icon);
            }

            if values.chevron {
                row = row.on_click(|_, _, _| {});
            }

            if is_danger(&values, id) {
                row = row.tone(ActionTone::Danger);
            }

            row
        });
        let list = List::new("playground-list")
            .label("Settings")
            .wrap(values.wrap)
            .children(rows);
        let props = vec![
            playground::switch(
                "icon",
                values.icon,
                false,
                |view: &mut Self, value| view.values.icon = value,
                cx,
            ),
            playground::switch(
                "description",
                values.description,
                false,
                |view: &mut Self, value| view.values.description = value,
                cx,
            ),
            playground::switch(
                "wrap",
                values.wrap,
                !values.description,
                |view: &mut Self, value| view.values.wrap = value,
                cx,
            ),
            playground::switch(
                "chevron",
                values.chevron,
                false,
                |view: &mut Self, value| view.values.chevron = value,
                cx,
            ),
            playground::switch(
                "danger",
                values.danger,
                false,
                |view: &mut Self, value| view.values.danger = value,
                cx,
            ),
        ];

        playground::frame(
            "list-playground",
            div().w_full().max_w(px(360.0)).child(list),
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
    fn switched_off_values_are_left_out_of_the_code() {
        let code = code(&Values {
            chevron: false,
            danger: false,
            description: false,
            icon: false,
            wrap: true,
        });

        assert!(code.starts_with("use grid_gpui::{List, ListRow};"));
        assert!(!code.contains(".description("));
        assert!(!code.contains(".wrap("));
        assert!(!code.contains(".on_click("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            wrap: true,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{ActionTone, IconName, List, ListRow};"));
        assert!(code.contains(".wrap(true)"));
        assert!(code.contains(".icon(IconName::Person)"));
        assert!(code.contains(".tone(ActionTone::Danger)"));
    }
}
