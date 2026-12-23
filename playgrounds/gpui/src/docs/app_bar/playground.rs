use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{ActiveTheme, AppBar, AppBarAction, IconName, InputState, tokens};

const TITLE: &str = "Orders";

/// Icon, its name in code and label of each action.
const ACTIONS: [(IconName, &str, &str); 2] = [
    (IconName::Search, "Search", "Search"),
    (IconName::Add, "Add", "New order"),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: usize,
    back: bool,
    large: bool,
}

const INITIAL: Values = Values {
    actions: 1,
    back: true,
    large: false,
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

/// Returns the code of an app bar with these values.
fn code(values: &Values, title: &str) -> String {
    let mut names = vec!["AppBar"];
    let mut calls = String::new();

    if values.actions > 0 {
        names.extend(["AppBarAction", "IconName"]);
    }

    if values.back {
        calls.push_str("\n    .on_back(|_, _, _| {})");
    }

    if values.large {
        calls.push_str("\n    .large(true)");
    }

    for (_, icon, label) in ACTIONS.iter().take(values.actions) {
        calls.push_str(&format!(
            "\n    .action(AppBarAction::new(IconName::{icon}, {label:?}))"
        ));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nAppBar::new(\"screen\", {title:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let mut bar = AppBar::new("playground-app-bar", title.clone())
            .large(values.large)
            .child(
                div()
                    .h(px(320.0))
                    .p(tokens::SPACE_4)
                    .child("Scroll this screen."),
            );

        if values.back {
            bar = bar.on_back(|_, _, _| {});
        }

        for (icon, _, label) in ACTIONS.iter().take(values.actions) {
            bar = bar.action(AppBarAction::new(*icon, *label));
        }

        let preview = div().flex().justify_center().w_full().child(
            div()
                .w_full()
                .max_w(px(360.0))
                .h(px(240.0))
                .border_1()
                .border_color(cx.theme().colors.line)
                .child(bar),
        );
        let props = vec![
            playground::segmented(
                "actions",
                &[("0", 0), ("1", 1), ("2", 2)],
                values.actions,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
            playground::switch(
                "back",
                values.back,
                false,
                |view: &mut Self, value| view.values.back = value,
                cx,
            ),
            playground::switch(
                "large",
                values.large,
                false,
                |view: &mut Self, value| view.values.large = value,
                cx,
            ),
        ];
        let content = vec![playground::text("title", &self.title, cx)];
        let is_changed = values != INITIAL || title != TITLE;

        playground::frame(
            "app-bar-playground",
            preview,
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
    fn a_bar_without_actions_imports_only_the_bar() {
        let code = code(
            &Values {
                actions: 0,
                back: false,
                large: true,
            },
            "Inbox",
        );

        assert_eq!(
            code,
            "use grid_gpui::AppBar;\n\nAppBar::new(\"screen\", \"Inbox\")\n    .large(true)"
        );
    }
}
