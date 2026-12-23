use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Inline, Prose, ProseItem};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(520.0)).child(
        Prose::new("summary")
            .h2("Weekly summary")
            .p(Inline::new()
                .text("Revenue grew ")
                .strong("12%")
                .text(" over the previous week. The details are in the ")
                .link("billing report", "https://example.com")
                .text(", for the ")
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
            .quote("Make it work, make it right, make it fast."),
    )
}
