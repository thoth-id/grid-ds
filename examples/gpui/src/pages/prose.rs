use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, CodeBlock, Inline, Prose, ProseItem, ProseTable, Size, tokens};

const TOML: &str = "[server]\nhost = \"0.0.0.0\"\nport = 8080\n\n[billing]\nclose_day = 1\ncurrency = \"BRL\"";

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
];

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            super::matrix(&["preview"], &["sm", "md", "lg"], cx, |row, _| {
                div()
                    .w(px(560.0))
                    .pb(px(8.0))
                    .child(
                        Prose::new(("sizes", row))
                            .size([Size::Sm, Size::Md, Size::Lg][row])
                            .h3("Rollback")
                            .p(Inline::new()
                                .text("To undo the change, run ")
                                .code("acme rollback --last")
                                .text(" and read the ")
                                .link("runbook", "https://example.com/runbook")
                                .text("."))
                            .ul(["Takes about a minute", "Safe to repeat"]),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let line = cx.theme().colors.line;
    let summary = Prose::new("summary")
        .h2("Weekly summary")
        .p(Inline::new()
            .text("Revenue grew ")
            .strong("12%")
            .text(" over the previous week, led by the São Paulo store. The full breakdown is in the ")
            .link("billing report", "https://example.com/report")
            .text(", and the notes below are for the ")
            .emphasis("operations")
            .text(" team."))
        .h3("What shipped")
        .ul([
            ProseItem::new(
                Inline::new()
                    .text("Pix refunds, behind ")
                    .code("PIX_REFUNDS")
                    .text("."),
            ),
            ProseItem::new("Faster invoice export:")
                .ul(["CSV in under 2 seconds", "PDF for a single order"]),
        ])
        .h3("Next steps")
        .ol([
            Inline::new().text("Set ").code("BILLING_KEY").text(" in production."),
            Inline::new().text("Review the refund limits with finance."),
            Inline::new().text("Close the month on the first day."),
        ])
        .quote("Make it work, make it right, make it fast.")
        .child(CodeBlock::new("toml", TOML).title("config.toml"))
        .table(
            ProseTable::new(["Store", "Orders", "Revenue"])
                .row(["São Paulo", "1.284", "R$ 182.400,00"])
                .row(["Curitiba", "642", "R$ 74.950,00"]),
        )
        .rule()
        .p("Sent by the reporting bot.");
    let short = Prose::new("short")
        .size(Size::Sm)
        .p(Inline::new()
            .text("Here is the ")
            .strong("short version")
            .text(": run ")
            .code("acme sync")
            .text(" and wait for the green check."))
        .ul(["Takes about a minute", "Safe to repeat"]);
    let rollback = Prose::new("rollback")
        .size(Size::Lg)
        .h3("Rollback")
        .p(Inline::new()
            .text("To undo the change, run ")
            .code("acme rollback --last")
            .text(" or:"))
        .pre("acme deploy --tag v1.8.2\nacme migrate down 1")
        .p(Inline::new()
            .text("Questions? See the ")
            .link("runbook", "https://example.com/runbook")
            .text("."));

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_8)
        .max_w(px(640.0))
        .child(summary)
        .child(
            div()
                .p(tokens::SPACE_4)
                .border_1()
                .border_color(line)
                .child(short),
        )
        .child(rollback)
}
