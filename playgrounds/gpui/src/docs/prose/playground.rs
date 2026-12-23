use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Inline, InputState, Prose, Size};

const HEADING: &str = "Rollback";
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

struct Playground {
    heading: Entity<InputState>,
    size: Size,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        heading: playground::text_state(HEADING, window, cx),
        size: Size::Md,
    })
    .into()
}

/// Returns the code of a prose with these values, without the ones that are the default.
fn code(size: Size, heading: &str) -> String {
    let mut names = vec!["Inline", "Prose"];
    let mut calls = String::new();

    if size != Size::Md {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{size:?})"));
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nProse::new(\"rollback\"){calls}\n    .h2({heading:?})\n    \
         .p(Inline::new()\n        .text(\"To undo the change, run \")\n        \
         .code(\"acme rollback\")\n        .text(\" and check the logs.\"))\n    \
         .ul([\"Takes about a minute\", \"Safe to repeat\"])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let heading = self.heading.read(cx).value();
        let size = self.size;
        let prose = Prose::new("playground-prose")
            .size(size)
            .h2(heading.clone())
            .p(Inline::new()
                .text("To undo the change, run ")
                .code("acme rollback")
                .text(" and check the logs."))
            .ul(["Takes about a minute", "Safe to repeat"]);
        let props = vec![playground::segmented(
            "size",
            SIZES,
            size,
            |view: &mut Self, value| view.size = value,
            cx,
        )];
        let content = vec![playground::text("heading", &self.heading, cx)];
        let is_changed = size != Size::Md || heading != HEADING;
        let source = code(size, &heading);

        playground::frame(
            "prose-playground",
            div().w_full().max_w(px(480.0)).child(prose),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.size = Size::Md;
                view.heading
                    .update(cx, |heading, cx| heading.set_value(HEADING, window, cx));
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
    fn the_default_size_is_left_out_of_the_code() {
        let code = code(Size::Md, HEADING);

        assert!(code.starts_with("use grid_gpui::{Inline, Prose};"));
        assert!(!code.contains(".size("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(Size::Lg, "Say \"hi\"");

        assert!(code.starts_with("use grid_gpui::{Inline, Prose, Size};"));
        assert!(code.contains(".size(Size::Lg)"));
        assert!(code.contains(".h2(\"Say \\\"hi\\\"\")"));
    }
}
