use super::{column, row, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, PixPayload, QrCode};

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
            .description("Pedido 20481, 3 itens")
            .build()
            .unwrap_or_default();
            let caption = |text: &'static str| {
                div().text_size(px(13.0)).text_color(muted).child(text)
            };

            row().items_start().gap(px(24.0)).children([
                column()
                    .gap(px(8.0))
                    .child(
                        QrCode::new("link", "https://acme.com.br/pedidos/20481")
                            .size(px(140.0))
                            .label("Link do pedido"),
                    )
                    .child(caption("Link curto, versão pequena")),
                column()
                    .gap(px(8.0))
                    .child(QrCode::new("pix", pix).size(px(200.0)))
                    .child(caption("Código Pix com valor")),
                column()
                    .gap(px(8.0))
                    .child(QrCode::new("long", long).size(px(240.0)))
                    .child(caption("Chave aleatória e descrição")),
            ])
        },
        cx,
    )
}
