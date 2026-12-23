use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Button, OpenHandle, Popover, Size, tokens};

struct Storage {
    popover: OpenHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let popover = OpenHandle::new(cx);

    cx.new(|_| Storage { popover }).into()
}

impl Render for Storage {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let popover = self.popover.clone();

        Popover::new("storage")
            .label("Storage")
            .handle(&self.popover)
            .trigger(Button::new("storage-button", "Storage"))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .items_start()
                    .gap(tokens::SPACE_3)
                    .child("8 GB of 10 GB used.")
                    .child(
                        Button::new("done", "Got it")
                            .size(Size::Sm)
                            .on_click(move |_, window, cx| popover.close(window, cx)),
                    ),
            )
    }
}
