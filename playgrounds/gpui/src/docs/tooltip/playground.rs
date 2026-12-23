use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window};
use grid_gpui::{IconButton, IconName, InputState, Tooltip, TooltipSide};
use std::time::Duration;

const CONTENT: &str = "Copy link";

const SIDES: &[(&str, TooltipSide)] = &[
    ("top", TooltipSide::Top),
    ("bottom", TooltipSide::Bottom),
    ("right", TooltipSide::Right),
];
const DELAYS: &[(&str, u64)] = &[("0", 0), ("400", 400), ("1000", 1000)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    delay: u64,
    side: TooltipSide,
}

const INITIAL: Values = Values {
    delay: 400,
    side: TooltipSide::Top,
};

struct Playground {
    content: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a tooltip with these values, without the ones that are the default.
fn code(values: &Values, content: &str) -> String {
    let mut names = vec!["IconButton", "IconName", "Tooltip"];
    let mut calls = String::new();

    if values.side != TooltipSide::default() {
        names.push("TooltipSide");
        calls.push_str(&format!("\n.side(TooltipSide::{:?})", values.side));
    }

    let is_delayed = values.delay != INITIAL.delay;

    if is_delayed {
        calls.push_str(&format!(
            "\n.delay(Duration::from_millis({}))",
            values.delay
        ));
    }

    let imports = playground::use_grid(&names);
    let std = if is_delayed {
        "\nuse std::time::Duration;"
    } else {
        ""
    };
    let calls = calls.replace('\n', "\n    ");

    format!(
        "{imports}{std}\n\nTooltip::new(\n    \"tip\",\n    \
         IconButton::new(\"copy\", \"Copy link\", IconName::ContentCopy),\n    \
         {content:?},\n){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let content = self.content.read(cx).value();
        let tooltip = Tooltip::new(
            "playground-tooltip",
            IconButton::new("playground-copy", "Copy link", IconName::ContentCopy),
            content.clone(),
        )
        .side(values.side)
        .delay(Duration::from_millis(values.delay));
        let props = vec![
            playground::segmented(
                "side",
                SIDES,
                values.side,
                |view: &mut Self, value| view.values.side = value,
                cx,
            ),
            playground::segmented(
                "delay",
                DELAYS,
                values.delay,
                |view: &mut Self, value| view.values.delay = value,
                cx,
            ),
        ];
        let fields = vec![playground::text("content", &self.content, cx)];
        let is_changed = values != INITIAL || content != CONTENT;
        let source = code(&values, &content);

        playground::frame(
            "tooltip-playground",
            tooltip,
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.content
                    .update(cx, |content, cx| content.set_value(CONTENT, window, cx));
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
        let code = code(&INITIAL, CONTENT);

        assert!(code.starts_with("use grid_gpui::{IconButton, IconName, Tooltip};\n\n"));
        assert!(code.ends_with("\"Copy link\",\n)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            delay: 1000,
            side: TooltipSide::Bottom,
        };

        let code = code(&values, "Copy \"it\"");

        assert!(code.contains("Tooltip, TooltipSide};\nuse std::time::Duration;"));
        assert!(code.contains(".side(TooltipSide::Bottom)"));
        assert!(code.contains(".delay(Duration::from_millis(1000))"));
        assert!(code.contains("\"Copy \\\"it\\\"\""));
    }
}
