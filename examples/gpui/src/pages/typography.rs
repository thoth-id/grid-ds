use super::{column, row, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Code, Kbd, Link, Quote, StyledExt, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> gpui::Div {
    column()
        .max_w(px(640.0))
        .gap(tokens::SPACE_3)
        .children(
            [
                (tokens::TEXT_H1, "Projects"),
                (tokens::TEXT_H2, "Billing"),
                (tokens::TEXT_H3, "Monthly usage"),
            ]
            .map(|(token, sample)| div().text_style(token).child(sample)),
        )
        .child(
            row()
                .gap(tokens::SPACE_1)
                .child("Invoices go out on the")
                .child(Link::new("first-day", "first day").href("https://example.com"))
                .child("of each month. Set the key in")
                .child(div().flex().child(Code::new("BILLING_KEY")).child(".")),
        )
        .child(
            row()
                .gap(tokens::SPACE_1)
                .text_color(cx.theme().colors.ink_muted)
                .child("Press")
                .child(Kbd::new(if cx.platform_info().is_mac() { "⌘" } else { "Ctrl" }))
                .child(Kbd::new("K"))
                .child("to search."),
        )
        .child(
            div()
                .px(tokens::SPACE_4)
                .py(tokens::SPACE_3)
                .border_1()
                .border_color(cx.theme().colors.line)
                .bg(cx.theme().colors.surface)
                .font_family(tokens::FONT_MONO)
                .text_size(px(13.0))
                .line_height(px(20.0))
                .child("pnpm add @acme/grid"),
        )
        .child(Quote::new("Make it work, make it right, make it fast."))
        .child(
            column()
                .gap(tokens::SPACE_2)
                .children(
                    [
                        (tokens::TEXT_BODY, "Invoices are sent on the first day of each month."),
                        (tokens::TEXT_CAPTION, "Updated 5 min ago"),
                        (tokens::TEXT_NUMERIC, "14:30  R$ 1.240,00"),
                    ]
                    .map(|(token, sample)| div().text_style(token).child(sample)),
                ),
        )
}
