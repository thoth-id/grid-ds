use super::{row, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*};
use grid_gpui::{BottomSheet, Snap, Button, ButtonVariant, close_dialog};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(
        BottomSheet::new("address", "Endereço de entrega")
            .snap_points([Snap::Percent(40.0), Snap::Percent(80.0)])
            .trigger(Button::new("open", "Escolher endereço"))
            .child(div().child("Casa, Rua das Acácias, 120, Pinheiros"))
            .footer(
                Button::new("confirm", "Confirmar")
                    .variant(ButtonVariant::Primary)
                    .block(true)
                    .on_click(|_, window, cx| close_dialog(window, cx)),
            ),
    )
}
