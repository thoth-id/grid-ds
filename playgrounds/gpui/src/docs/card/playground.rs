use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    Badge, Button, ButtonVariant, Card, CardContent, CardDescription, CardFooter, CardHeader,
    CardTitle, InputState, Tone,
};

const TITLE: &str = "Monthly usage";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    description: bool,
    footer: bool,
}

const INITIAL: Values = Values {
    actions: true,
    description: true,
    footer: true,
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

/// Returns the code of a card with these values.
fn code(values: &Values, title: &str) -> String {
    let mut names = Vec::new();
    let mut header = format!("\n            .child(CardTitle::new({title:?}))");
    let mut footer = String::new();

    if values.actions {
        names.push("Badge");
    }

    if values.footer {
        names.extend(["Button", "ButtonVariant"]);
        footer.push_str(
            "\n    .child(CardFooter::new().child(\n        Button::new(\"upgrade\", \"Upgrade\").variant(ButtonVariant::Primary),\n    ))",
        );
    }

    names.extend(["Card", "CardContent"]);

    if values.description {
        names.push("CardDescription");
        header.push_str("\n            .child(CardDescription::new(\"1 to 31 December\"))");
    }

    if values.footer {
        names.push("CardFooter");
    }

    names.extend(["CardHeader", "CardTitle"]);

    if values.actions {
        names.push("Tone");
        header.push_str("\n            .actions(Badge::new(\"82% used\").tone(Tone::Warning))");
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nCard::new()\n    .child(\n        CardHeader::new(){header},\n    )\n    .child(CardContent::new().child(\"8.2 GB of 10 GB\")){footer}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let header = CardHeader::new()
            .child(CardTitle::new(title.clone()))
            .when(values.description, |header| {
                header.child(CardDescription::new("1 to 31 December"))
            });
        let header = if values.actions {
            header.actions(Badge::new("82% used").tone(Tone::Warning))
        } else {
            header
        };
        let card = Card::new()
            .child(header)
            .child(CardContent::new().child("8.2 GB of 10 GB"))
            .when(values.footer, |card| {
                card.child(CardFooter::new().child(
                    Button::new("playground-upgrade", "Upgrade").variant(ButtonVariant::Primary),
                ))
            });
        let props = vec![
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
                "footer",
                values.footer,
                false,
                |view: &mut Self, value| view.values.footer = value,
                cx,
            ),
        ];
        let content = vec![playground::text("title", &self.title, cx)];
        let is_changed = values != INITIAL || title != TITLE;

        playground::frame(
            "card-playground",
            div().w_full().max_w(px(360.0)).child(card),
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
            description: false,
            footer: false,
        };

        let code = code(&values, "Say \"hi\"");

        assert!(code.starts_with("use grid_gpui::{Card, CardContent, CardHeader, CardTitle};"));
        assert!(code.contains("CardTitle::new(\"Say \\\"hi\\\"\")"));
        assert!(!code.contains("CardFooter"));
        assert!(!code.contains(".actions("));
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let code = code(&INITIAL, TITLE);

        for name in [
            "Badge",
            "Button",
            "ButtonVariant",
            "Card",
            "CardContent",
            "CardDescription",
            "CardFooter",
            "CardHeader",
            "CardTitle",
            "Tone",
        ] {
            let imports = code.split(';').next().unwrap();

            assert!(
                imports
                    .split(|letter: char| !letter.is_alphanumeric())
                    .any(|word| word == name),
                "{name}"
            );
        }
    }
}
