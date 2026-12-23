use super::{column, matrix, row, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, PixPayload, QrCode};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "Content", view: content },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let muted = cx.theme().colors.ink_muted;
            let pix = PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
                .amount(349.9)
                .txid("PED20481")
                .build()
                .unwrap_or_default();
            let long = PixPayload::new(
                "3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11",
                "Acme Comércio Ltda",
                "São Paulo",
            )
            .amount(1280.0)
            .txid("PED20481")
            .description("Order 20481, 3 items")
            .build()
            .unwrap_or_default();
            let caption = |text: &'static str| {
                div().text_size(px(13.0)).text_color(muted).child(text)
            };

            row().items_start().gap(px(24.0)).children([
                column()
                    .gap(px(8.0))
                    .child(
                        QrCode::new("link", "https://acme.com/orders/20481")
                            .size(px(140.0))
                            .label("Order link"),
                    )
                    .child(caption("Short link, small version")),
                column()
                    .gap(px(8.0))
                    .child(QrCode::new("pix", pix).size(px(200.0)))
                    .child(caption("Pix code with amount")),
                column()
                    .gap(px(8.0))
                    .child(QrCode::new("long", long).size(px(240.0)))
                    .child(caption("Random key and description")),
            ])
        },
        cx,
    )
}

fn pix() -> String {
    PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
        .amount(349.9)
        .txid("PED20481")
        .build()
        .unwrap_or_default()
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["96", "140", "200"], &["short link", "pix code"], cx, |kind, column| {
                let value = if kind == 0 { "https://acme.com/orders/20481".to_string() } else { pix() };

                QrCode::new(("size", kind * 3 + column), value)
                    .size(px([96.0, 140.0, 200.0][column]))
                    .label(["short link", "pix code"][kind])
                    .into_any_element()
            })
        },
        cx,
    )
}

fn content(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let long = PixPayload::new(
                "3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11",
                "Acme Comércio Ltda",
                "São Paulo",
            )
            .amount(1280.0)
            .txid("PED20481")
            .description("Order 20481, 3 items")
            .build()
            .unwrap_or_default();

            matrix(&["short link", "pix code", "pix code, long"], &["qr"], cx, move |_, column| {
                let value = match column {
                    0 => "https://acme.com/orders/20481".to_string(),
                    1 => pix(),
                    _ => long.clone(),
                };

                QrCode::new(("content", column), value)
                    .size(px(140.0))
                    .label(["short link", "pix code", "pix code, long"][column])
                    .into_any_element()
            })
        },
        cx,
    )
}
