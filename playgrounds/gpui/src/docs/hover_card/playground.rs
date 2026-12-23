use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window,
    prelude::*, px,
};
use grid_gpui::{Align, Button, ButtonVariant, HoverCard, InputState};
use std::time::Duration;

const TRIGGER: &str = "@marina.souza";
const CONTENT: &str = "Finance, Estrela Bakery. Joined March 2024.";

const ALIGNS: &[(&str, Align)] = &[("start", Align::Start), ("end", Align::End)];
const WIDTHS: &[(&str, Option<u16>)] = &[("not set", None), ("240", Some(240)), ("360", Some(360))];
const OPEN_DELAYS: &[(&str, Option<u16>)] =
    &[("not set", None), ("100", Some(100)), ("1500", Some(1500))];
const CLOSE_DELAYS: &[(&str, Option<u16>)] =
    &[("not set", None), ("0", Some(0)), ("1000", Some(1000))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: Align,
    close_delay: Option<u16>,
    open_delay: Option<u16>,
    width: Option<u16>,
}

const INITIAL: Values = Values {
    align: Align::Start,
    close_delay: None,
    open_delay: None,
    width: None,
};

struct Playground {
    content: Entity<InputState>,
    trigger: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        trigger: playground::text_state(TRIGGER, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a card with these values, without the ones that are the default.
fn code(values: &Values, trigger: &str, content: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();
    let mut std_use = "";

    if values.align != Align::default() {
        names.push("Align");
        calls.push_str(&format!("\n    .align(Align::{:?})", values.align));
    }

    if let Some(delay) = values.close_delay {
        calls.push_str(&format!("\n    .close_delay(Duration::from_millis({delay}))"));
    }

    if let Some(delay) = values.open_delay {
        calls.push_str(&format!("\n    .open_delay(Duration::from_millis({delay}))"));
    }

    if values.close_delay.is_some() || values.open_delay.is_some() {
        std_use = "\nuse std::time::Duration;";
    }

    if let Some(width) = values.width {
        calls.push_str(&format!("\n    .width(px({width}.0))"));
    }

    names.extend(["Button", "ButtonVariant", "HoverCard"]);

    let gpui_use = if values.width.is_some() {
        "use gpui::{ParentElement, px};"
    } else {
        "use gpui::ParentElement;"
    };
    let imports = playground::use_grid(&names);

    format!(
        "{gpui_use}\n{imports}{std_use}\n\nHoverCard::new(\"profile\"){calls}\n    .trigger(\n        Button::new(\"profile-link\", {trigger:?}).variant(ButtonVariant::Ghost),\n    )\n    .child({content:?})"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let trigger: SharedString = self.trigger.read(cx).value();
        let content: SharedString = self.content.read(cx).value();
        let mut card = HoverCard::new("playground-hover-card")
            .align(values.align)
            .trigger(
                Button::new("playground-link", trigger.clone()).variant(ButtonVariant::Ghost),
            )
            .child(content.clone());

        if let Some(delay) = values.close_delay {
            card = card.close_delay(Duration::from_millis(delay.into()));
        }

        if let Some(delay) = values.open_delay {
            card = card.open_delay(Duration::from_millis(delay.into()));
        }

        if let Some(width) = values.width {
            card = card.width(px(width.into()));
        }

        let props = vec![
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
                cx,
            ),
            playground::segmented(
                "width",
                WIDTHS,
                values.width,
                |view: &mut Self, value| view.values.width = value,
                cx,
            ),
            playground::segmented(
                "open_delay",
                OPEN_DELAYS,
                values.open_delay,
                |view: &mut Self, value| view.values.open_delay = value,
                cx,
            ),
            playground::segmented(
                "close_delay",
                CLOSE_DELAYS,
                values.close_delay,
                |view: &mut Self, value| view.values.close_delay = value,
                cx,
            ),
        ];
        let fields = vec![
            playground::text("trigger", &self.trigger, cx),
            playground::text("content", &self.content, cx),
        ];
        let is_changed = values != INITIAL || trigger != TRIGGER || content != CONTENT;
        let source = code(&values, &trigger, &content);

        playground::frame(
            "hover-card-playground",
            card,
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.trigger
                    .update(cx, |text, cx| text.set_value(TRIGGER, window, cx));
                view.content
                    .update(cx, |text, cx| text.set_value(CONTENT, window, cx));
            },
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, TRIGGER, CONTENT);

        assert!(code.starts_with(
            "use gpui::ParentElement;\nuse grid_gpui::{Button, ButtonVariant, HoverCard};"
        ));
        assert!(!code.contains("Duration"));
        assert!(!code.contains(".width"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            align: Align::End,
            open_delay: Some(100),
            width: Some(240),
            ..INITIAL
        };

        let code = code(&values, TRIGGER, CONTENT);

        assert!(code.contains("use gpui::{ParentElement, px};"));
        assert!(code.contains("use std::time::Duration;"));
        assert!(code.contains(".align(Align::End)\n    .open_delay(Duration::from_millis(100))"));
    }
}
