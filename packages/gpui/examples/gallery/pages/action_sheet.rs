use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{ActionSheet, ActionTone, Button, IconName, SheetAction};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(
        ActionSheet::new("order", "Pedido 4807")
            .trigger(Button::new("open", "Mais opções"))
            .actions([
                SheetAction::new("Compartilhar pedido").icon(IconName::IosShare),
                SheetAction::new("Repetir pedido").icon(IconName::Replay),
                SheetAction::new("Falar com o suporte").disabled(true),
                SheetAction::new("Cancelar pedido")
                    .icon(IconName::Delete)
                    .tone(ActionTone::Danger),
            ])
            .cancel_label("Cancelar"),
    )
}
