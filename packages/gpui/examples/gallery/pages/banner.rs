use super::{column, still};
use gpui::{AnyView, App, Window, prelude::*, px};
use grid_gpui::{
    ActionTone, Banner, BannerContent, BannerTitle, BannerTone, Button, ButtonVariant, Size,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .mx(px(-16.0))
                .gap(px(12.0))
                .child(
                    Banner::new("info")
                        .tone(BannerTone::Info)
                        .dismissible(true)
                        .child(BannerContent::new(
                            "A versão 4.2 chegou com relatórios por período.",
                        ))
                        .actions(Button::new("news", "Ver novidades").size(Size::Sm)),
                )
                .child(
                    Banner::new("neutral")
                        .child(BannerTitle::new("Modo somente leitura."))
                        .child(BannerContent::new(
                            "Você pode ver os pedidos, mas não alterá-los.",
                        ))
                        .actions(Button::new("edit", "Solicitar edição").size(Size::Sm)),
                )
                .child(
                    Banner::new("warning")
                        .tone(BannerTone::Warning)
                        .dismissible(true)
                        .child(BannerTitle::new("Manutenção programada."))
                        .child(BannerContent::new(
                            "O sistema ficará fora do ar no domingo, das 2h às 4h.",
                        )),
                )
                .child(
                    Banner::new("danger")
                        .tone(BannerTone::Danger)
                        .child(BannerTitle::new("Pagamento recusado."))
                        .child(BannerContent::new(
                            "Atualize a forma de pagamento até 15 de novembro para não perder o acesso.",
                        ))
                        .actions(
                            Button::new("card", "Atualizar cartão")
                                .size(Size::Sm)
                                .variant(ButtonVariant::Primary)
                                .tone(ActionTone::Danger),
                        ),
                )
        },
        cx,
    )
}
