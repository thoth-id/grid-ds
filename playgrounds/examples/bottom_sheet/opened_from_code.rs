use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{BottomSheet, Button, OpenHandle};

struct Receipt {
    sheet: OpenHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let sheet = OpenHandle::new(cx);

    cx.new(|_| Receipt { sheet }).into()
}

impl Render for Receipt {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let sheet = self.sheet.clone();

        div()
            .child(
                Button::new("show", "Show receipt")
                    .on_click(move |_, window, cx| sheet.open(window, cx)),
            )
            .child(
                BottomSheet::new("receipt", "Receipt")
                    .handle(&self.sheet)
                    .child("Paid R$ 249,90 with Pix."),
            )
    }
}
