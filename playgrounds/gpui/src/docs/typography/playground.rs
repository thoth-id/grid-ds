use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*,
};
use grid_gpui::{ActiveTheme, InputState, StyledExt, tokens};

const TEXT: &str = "Projects";
const STYLES: &[(&str, Style)] = &[
    ("display", Style::Display),
    ("h1", Style::H1),
    ("h2", Style::H2),
    ("h3", Style::H3),
    ("body", Style::Body),
];

#[derive(Clone, Copy, Debug, PartialEq)]
enum Style {
    Display,
    H1,
    H2,
    H3,
    Body,
}

#[derive(Clone, Copy, PartialEq)]
struct Values {
    muted: bool,
    style: Style,
}

const INITIAL: Values = Values {
    muted: false,
    style: Style::H1,
};

struct Playground {
    text: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        text: playground::text_state(TEXT, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a text in this style.
fn code(values: &Values, text: &str) -> String {
    let token = match values.style {
        Style::Display => "TEXT_DISPLAY",
        Style::H1 => "TEXT_H1",
        Style::H2 => "TEXT_H2",
        Style::H3 => "TEXT_H3",
        Style::Body => "TEXT_BODY",
    };
    let mut names = Vec::new();
    let mut color = "";

    if values.muted {
        names.push("ActiveTheme");
        color = "\n    .text_color(cx.theme().colors.ink_muted)";
    }

    names.extend(["StyledExt", "tokens"]);

    let imports = playground::use_grid(&names);

    format!(
        "use gpui::{{div, prelude::*}};\n{imports}\n\ndiv()\n    \
         .text_style(tokens::{token}){color}\n    .child({text:?})"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let text = self.text.read(cx).value();
        let token = match values.style {
            Style::Display => tokens::TEXT_DISPLAY,
            Style::H1 => tokens::TEXT_H1,
            Style::H2 => tokens::TEXT_H2,
            Style::H3 => tokens::TEXT_H3,
            Style::Body => tokens::TEXT_BODY,
        };
        let muted = cx.theme().colors.ink_muted;
        let preview = div()
            .text_style(token)
            .when(values.muted, |preview| preview.text_color(muted))
            .child(text.clone());
        let props = vec![
            playground::select(
                "style",
                STYLES,
                values.style,
                |view: &mut Self, value| view.values.style = value,
                cx,
            ),
            playground::switch(
                "muted",
                values.muted,
                false,
                |view: &mut Self, value| view.values.muted = value,
                cx,
            ),
        ];
        let content = vec![playground::text("text", &self.text, cx)];
        let is_changed = values != INITIAL || text != TEXT;
        let source = code(&values, &text);

        playground::frame(
            "typography-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.text
                    .update(cx, |text, cx| text.set_value(TEXT, window, cx));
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
    fn a_text_that_is_not_muted_needs_no_theme() {
        let code = code(&INITIAL, TEXT);

        assert!(code.contains("use grid_gpui::{StyledExt, tokens};"));
        assert!(code.contains(".text_style(tokens::TEXT_H1)"));
        assert!(!code.contains("text_color"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            muted: true,
            style: Style::Body,
        };

        let code = code(&values, "Say \"hi\"");

        assert!(code.contains("use grid_gpui::{ActiveTheme, StyledExt, tokens};"));
        assert!(code.contains(".text_style(tokens::TEXT_BODY)"));
        assert!(code.ends_with(".child(\"Say \\\"hi\\\"\")"));
    }
}
