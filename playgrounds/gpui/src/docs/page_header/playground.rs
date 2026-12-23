use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{
    Breadcrumb, BreadcrumbItem, Button, ButtonVariant, InputState, PageHeader,
    PageHeaderDescription, PageHeaderTitle, TabItem, Tabs,
};

const TITLE: &str = "Workspace";
const DESCRIPTION: &str = "Name, members and billing for Acme Ltda.";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    breadcrumb: bool,
    description: bool,
    tabs: bool,
}

const INITIAL: Values = Values {
    actions: true,
    breadcrumb: true,
    description: true,
    tabs: false,
};

struct Playground {
    tab: SharedString,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        tab: "general".into(),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a page header with these values.
fn code(values: &Values, title: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.breadcrumb {
        names.extend(["Breadcrumb", "BreadcrumbItem"]);
        calls.push_str(
            "\n    .breadcrumb(\n        Breadcrumb::new(\"path\")\n\
                \x20           .item(BreadcrumbItem::new(\"Settings\").on_click(|_, _, _| {}))\n\
                \x20           .item(BreadcrumbItem::new(\"Workspace\")),\n    )",
        );
    }

    calls.push_str(&format!("\n    .child(PageHeaderTitle::new({title:?}))"));

    if values.actions {
        names.extend(["Button", "ButtonVariant"]);
    }

    names.push("PageHeader");

    if values.description {
        names.push("PageHeaderDescription");
        calls.push_str(&format!(
            "\n    .child(PageHeaderDescription::new(\n        {DESCRIPTION:?},\n    ))"
        ));
    }

    names.push("PageHeaderTitle");

    if values.actions {
        calls.push_str(
            "\n    .actions(Button::new(\"save\", \"Save changes\").variant(ButtonVariant::Primary))",
        );
    }

    if values.tabs {
        names.extend(["TabItem", "Tabs"]);
        calls.push_str(
            "\n    .tabs(\n        Tabs::new(\"sections\")\n            .label(\"Workspace sections\")\n\
                \x20           .items([\n                TabItem::new(\"general\", \"General\"),\n\
                \x20               TabItem::new(\"members\", \"Members\"),\n            ])\n\
                \x20           .value(\"general\"),\n    )",
        );
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nPageHeader::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let view = cx.entity();
        let header = PageHeader::new()
            .child(PageHeaderTitle::new(title.clone()))
            .when(values.description, |header| {
                header.child(PageHeaderDescription::new(DESCRIPTION))
            });
        let header = if values.breadcrumb {
            header.breadcrumb(
                Breadcrumb::new("playground-path")
                    .item(BreadcrumbItem::new("Settings").on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Workspace")),
            )
        } else {
            header
        };
        let header = if values.actions {
            header.actions(
                Button::new("playground-save", "Save changes").variant(ButtonVariant::Primary),
            )
        } else {
            header
        };
        let header = if values.tabs {
            header.tabs(
                Tabs::new("playground-sections")
                    .label("Workspace sections")
                    .items([
                        TabItem::new("general", "General"),
                        TabItem::new("members", "Members"),
                    ])
                    .value(self.tab.clone())
                    .on_value_change(move |tab, _, cx| {
                        view.update(cx, |view, cx| {
                            view.tab = tab.clone();
                            cx.notify();
                        })
                    }),
            )
        } else {
            header
        };
        let props = vec![
            playground::switch(
                "breadcrumb",
                values.breadcrumb,
                false,
                |view: &mut Self, value| view.values.breadcrumb = value,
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
                "actions",
                values.actions,
                false,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
            playground::switch(
                "tabs",
                values.tabs,
                false,
                |view: &mut Self, value| view.values.tabs = value,
                cx,
            ),
        ];
        let content = vec![playground::text("title", &self.title, cx)];
        let is_changed = values != INITIAL || title != TITLE;

        playground::frame(
            "page-header-playground",
            div().w_full().child(header),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.title
                    .update(cx, |title, cx| title.set_value(TITLE, window, cx));
            },
            code(&values, &title),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn switched_off_parts_are_left_out_of_the_code() {
        let values = Values {
            actions: false,
            breadcrumb: false,
            description: false,
            tabs: false,
        };

        assert_eq!(
            code(&values, TITLE),
            "use grid_gpui::{PageHeader, PageHeaderTitle};\n\nPageHeader::new()\n\
                \x20   .child(PageHeaderTitle::new(\"Workspace\"))"
        );
    }

    #[test]
    fn every_part_is_imported() {
        let code = code(
            &Values {
                tabs: true,
                ..INITIAL
            },
            TITLE,
        );

        for name in ["Breadcrumb,", "BreadcrumbItem", "ButtonVariant", "Tabs"] {
            assert!(code.split(';').next().unwrap().contains(name), "{name}");
        }
    }
}
