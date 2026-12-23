use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ActiveTheme, StyledExt, tokens};

#[derive(IntoElement)]
struct Headings;

impl gpui::RenderOnce for Headings {
    fn render(self, _window: &mut gpui::Window, cx: &mut gpui::App) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .max_w(px(480.0))
            .child(div().text_style(tokens::TEXT_H1).child("Projects"))
            .child(div().text_style(tokens::TEXT_H2).child("Billing"))
            .child(div().text_style(tokens::TEXT_H3).child("Monthly usage"))
            .child("Invoices are sent on the first day of each month.")
            .child(
                div()
                    .text_color(cx.theme().colors.ink_muted)
                    .child("Updated 5 minutes ago."),
            )
    }
}

pub fn example() -> impl IntoElement {
    Headings
}
