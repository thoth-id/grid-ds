use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{
    Button, ButtonVariant, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle,
    IconName, InputState,
};

const TITLE: &str = "No projects yet";
const DESCRIPTION: &str = "Projects you create appear here.";

const ICONS: &[(&str, IconName)] = &[
    ("inbox", IconName::Inbox),
    ("folder", IconName::Folder),
    ("notifications", IconName::Notifications),
    ("search", IconName::Search),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    description: bool,
    icon: IconName,
}

const INITIAL: Values = Values {
    actions: true,
    description: true,
    icon: IconName::Folder,
};

struct Playground {
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of an empty state with these values, without the ones that are the default.
fn code(values: &Values, title: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.actions {
        names.extend(["Button", "ButtonVariant"]);
    }

    names.push("EmptyState");

    if values.actions {
        names.push("EmptyStateActions");
    }

    if values.description {
        names.push("EmptyStateDescription");
    }

    names.push("EmptyStateTitle");

    if values.icon != IconName::Inbox {
        names.push("IconName");
        calls.push_str(&format!("\n    .icon(IconName::{:?})", values.icon));
    }

    calls.push_str(&format!("\n    .child(EmptyStateTitle::new({title:?}))"));

    if values.description {
        calls.push_str(&format!(
            "\n    .child(EmptyStateDescription::new({DESCRIPTION:?}))"
        ));
    }

    if values.actions {
        calls.push_str(
            "\n    .child(EmptyStateActions::new().child(\n        Button::new(\"new-project\", \"New project\").variant(ButtonVariant::Primary),\n    ))",
        );
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nEmptyState::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let empty = EmptyState::new()
            .icon(values.icon)
            .child(EmptyStateTitle::new(title.clone()))
            .when(values.description, |empty| {
                empty.child(EmptyStateDescription::new(DESCRIPTION))
            })
            .when(values.actions, |empty| {
                empty.child(EmptyStateActions::new().child(
                    Button::new("playground-new", "New project").variant(ButtonVariant::Primary),
                ))
            });
        let props = vec![
            playground::select(
                "icon",
                ICONS,
                values.icon,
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
                "actions",
                values.actions,
                false,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
        ];
        let content = vec![playground::text("title", &self.title, cx)];
        let is_changed = values != INITIAL || title != TITLE;

        playground::frame(
            "empty-state-playground",
            div().w_full().child(empty),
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
    fn default_values_are_left_out_of_the_code() {
        let values = Values {
            actions: false,
            description: false,
            icon: IconName::Inbox,
        };

        let code = code(&values, "Say \"hi\"");

        assert_eq!(
            code,
            "use grid_gpui::{EmptyState, EmptyStateTitle};\n\nEmptyState::new()\n    .child(EmptyStateTitle::new(\"Say \\\"hi\\\"\"))"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&INITIAL, TITLE);

        assert!(code.contains("EmptyStateDescription, EmptyStateTitle"));
        assert!(code.contains("IconName,"));
        assert!(code.contains(".icon(IconName::Folder)"));
        assert!(code.contains("EmptyStateActions::new()"));
    }
}
