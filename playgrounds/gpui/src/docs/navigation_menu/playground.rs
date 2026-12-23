use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{IconName, NavigationItem, NavigationLink, NavigationMenu};

/// Label, description, icon and its name in code of each link.
const LINKS: [(&str, &str, IconName, &str); 2] = [
    ("Orders", "Track every sale", IconName::Inbox, "Inbox"),
    ("Customers", "Know who buys", IconName::Person, "Person"),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    columns: usize,
    descriptions: bool,
    icons: bool,
}

const INITIAL: Values = Values {
    columns: 1,
    descriptions: true,
    icons: true,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a navigation menu with these values.
fn code(values: &Values) -> String {
    let mut names = Vec::new();

    if values.icons {
        names.push("IconName");
    }

    names.extend(["NavigationItem", "NavigationLink", "NavigationMenu"]);

    let links: String = LINKS
        .iter()
        .map(|(label, description, _, icon)| {
            let mut link = format!("\n                NavigationLink::new({label:?})");

            if values.descriptions {
                link.push_str(&format!(
                    "\n                    .description({description:?})"
                ));
            }

            if values.icons {
                link.push_str(&format!("\n                    .icon(IconName::{icon})"));
            }

            let path = format!("/{}", label.to_lowercase());

            link.push_str(&format!("\n                    .href({path:?}),"));

            link
        })
        .collect();
    let columns = values.columns;
    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nNavigationMenu::new(\"site\")\n    .label(\"Site\")\n    \
         .items([\n        NavigationItem::new(\"Product\")\n            \
         .columns({columns})\n            .links([{links}\n            ]),\n        \
         NavigationItem::new(\"Pricing\").href(\"/pricing\"),\n    ])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let links = LINKS.map(|(label, description, icon, _)| {
            let mut link = NavigationLink::new(label);

            if values.descriptions {
                link = link.description(description);
            }

            if values.icons {
                link = link.icon(icon);
            }

            link
        });
        let menu = NavigationMenu::new("playground-navigation")
            .label("Site")
            .items([
                NavigationItem::new("Product")
                    .columns(values.columns)
                    .links(links),
                NavigationItem::new("Pricing"),
            ]);
        let props = vec![
            playground::segmented(
                "columns",
                &[("1", 1), ("2", 2)],
                values.columns,
                |view: &mut Self, value| view.values.columns = value,
                cx,
            ),
            playground::switch(
                "icons",
                values.icons,
                false,
                |view: &mut Self, value| view.values.icons = value,
                cx,
            ),
            playground::switch(
                "descriptions",
                values.descriptions,
                false,
                |view: &mut Self, value| view.values.descriptions = value,
                cx,
            ),
        ];
        let preview = div()
            .flex()
            .items_start()
            .justify_center()
            .w_full()
            .h(px(240.0))
            .child(menu);

        playground::frame(
            "navigation-menu-playground",
            preview,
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
    fn a_menu_with_bare_links_drops_the_optional_calls() {
        let code = code(&Values {
            columns: 2,
            descriptions: false,
            icons: false,
        });

        assert!(code.starts_with(
            "use grid_gpui::{NavigationItem, NavigationLink, NavigationMenu};"
        ));
        assert!(code.contains(".columns(2)"));
        assert!(!code.contains(".description("));
        assert!(!code.contains(".icon("));
    }

    #[test]
    fn the_generated_lines_stay_short() {
        assert!(code(&INITIAL).lines().all(|line| line.len() <= 80));
    }
}
