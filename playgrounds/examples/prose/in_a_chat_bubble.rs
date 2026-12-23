use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Inline, Prose, Size};

#[derive(IntoElement)]
struct Bubble;

impl gpui::RenderOnce for Bubble {
    fn render(self, _window: &mut gpui::Window, cx: &mut gpui::App) -> impl IntoElement {
        div()
            .max_w(px(360.0))
            .p(px(16.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(
                Prose::new("answer")
                    .size(Size::Sm)
                    .p(Inline::new()
                        .text("Here is the ")
                        .strong("short version")
                        .text(": run ")
                        .code("acme sync")
                        .text(" and wait for the green check."))
                    .ul(["Takes about a minute", "Safe to repeat"]),
            )
    }
}

pub fn example() -> impl IntoElement {
    Bubble
}
