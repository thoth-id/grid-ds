use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Button, Confirm, OpenHandle};

struct Editor {
    confirm: OpenHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let confirm = OpenHandle::new(cx);

    cx.new(|_| Editor { confirm }).into()
}

impl Render for Editor {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let confirm = self.confirm.clone();

        div()
            .child(
                Button::new("leave", "Leave page")
                    .on_click(move |_, window, cx| confirm.open(window, cx)),
            )
            .child(
                Confirm::new(
                    "leave-confirm",
                    "Leave without saving?",
                    "Your changes are not saved.",
                )
                .action_label("Leave")
                .cancel_label("Keep editing")
                .handle(&self.confirm),
            )
    }
}
