use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Align, Anchor, AnchorMode, AnchorSide, Button, InputState, tokens,
};

const TRIGGER: &str = "Delivery fee";
const CONTENT: &str = "Free for orders over R$ 200,00.";

const MODES: &[(&str, AnchorMode)] = &[("click", AnchorMode::Click), ("hover", AnchorMode::Hover)];
const SIDES: &[(&str, AnchorSide)] = &[
    ("top", AnchorSide::Top),
    ("bottom", AnchorSide::Bottom),
    ("left", AnchorSide::Left),
    ("right", AnchorSide::Right),
];
const ALIGNS: &[(&str, Align)] = &[
    ("start", Align::Start),
    ("center", Align::Center),
    ("end", Align::End),
];
const OFFSETS: &[(&str, Option<u16>)] = &[("not set", None), ("0", Some(0)), ("12", Some(12))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: Align,
    mode: AnchorMode,
    offset: Option<u16>,
    side: AnchorSide,
}

const INITIAL: Values = Values {
    align: Align::Start,
    mode: AnchorMode::Click,
    offset: None,
    side: AnchorSide::Bottom,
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

/// Returns the code of an anchor with these values, without the ones that are the default.
fn code(values: &Values, trigger: &str, content: &str) -> String {
    let mut names = vec!["ActiveTheme"];
    let mut calls = String::new();

    if values.align != Align::default() {
        names.push("Align");
        calls.push_str(&format!("\n    .align(Align::{:?})", values.align));
    }

    names.push("Anchor");

    if values.mode != AnchorMode::default() {
        names.push("AnchorMode");
        calls.push_str(&format!("\n    .mode(AnchorMode::{:?})", values.mode));
    }

    if let Some(offset) = values.offset {
        calls.push_str(&format!("\n    .offset(px({offset}.0))"));
    }

    if values.side != AnchorSide::default() {
        names.push("AnchorSide");
        calls.push_str(&format!("\n    .side(AnchorSide::{:?})", values.side));
    }

    names.extend(["Button", "tokens"]);

    let imports = playground::use_grid(&names);

    format!(
        "use gpui::{{div, prelude::*, px}};\n{imports}\n\nlet colors = &cx.theme().colors;\n\nAnchor::new(\"fee\"){calls}\n    .label(\"Delivery\")\n    .trigger(Button::new(\"fee-trigger\", {trigger:?}))\n    .child(\n        div()\n            .w(px(200.0))\n            .p(tokens::SPACE_3)\n            .border_1()\n            .border_color(colors.line_strong)\n            .bg(colors.bg)\n            .child({content:?}),\n    )"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let trigger: SharedString = self.trigger.read(cx).value();
        let content: SharedString = self.content.read(cx).value();
        let colors = &cx.theme().colors;
        let panel = div()
            .w(px(200.0))
            .p(tokens::SPACE_3)
            .border_1()
            .border_color(colors.line_strong)
            .bg(colors.bg)
            .child(content.clone());
        // A mode keeps its own state, so each one gets its own id.
        let mut anchor = Anchor::new(("playground-anchor", values.mode as usize))
            .align(values.align)
            .mode(values.mode)
            .side(values.side)
            .label("Delivery")
            .trigger(Button::new("playground-fee", trigger.clone()))
            .child(panel);

        if let Some(offset) = values.offset {
            anchor = anchor.offset(px(offset.into()));
        }

        let props = vec![
            playground::segmented(
                "mode",
                MODES,
                values.mode,
                |view: &mut Self, value| view.values.mode = value,
                cx,
            ),
            playground::segmented(
                "side",
                SIDES,
                values.side,
                |view: &mut Self, value| view.values.side = value,
                cx,
            ),
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
                cx,
            ),
            playground::segmented(
                "offset",
                OFFSETS,
                values.offset,
                |view: &mut Self, value| view.values.offset = value,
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
            "anchor-playground",
            anchor,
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

        assert!(code.contains("use grid_gpui::{ActiveTheme, Anchor, Button, tokens};"));
        assert!(!code.contains(".side("));
        assert!(!code.contains(".offset("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            align: Align::End,
            mode: AnchorMode::Hover,
            offset: Some(12),
            side: AnchorSide::Top,
        };

        let code = code(&values, TRIGGER, CONTENT);

        assert!(code.contains("Align, Anchor, AnchorMode, AnchorSide, Button"));
        assert!(code.contains(".mode(AnchorMode::Hover)\n    .offset(px(12.0))"));
    }
}
