use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    Button, ButtonVariant, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
    IconName, Input, InputState, OpenHandle, close_dialog,
};

struct Rename {
    dialog: OpenHandle,
    name: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let name = cx.new(|cx| InputState::new(window, cx).with_value("Q4 report", window, cx));
    let dialog = OpenHandle::new(cx);

    cx.new(|_| Rename { dialog, name }).into()
}

impl Render for Rename {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let dialog = self.dialog.clone();

        div()
            .child(
                Button::new("rename", "Rename")
                    .icon(IconName::Edit)
                    .on_click(move |_, window, cx| dialog.open(window, cx)),
            )
            .child(
                Dialog::new("rename-dialog")
                    .handle(&self.dialog)
                    .label("Rename project")
                    .child(DialogHeader::new().child(DialogTitle::new("Rename project")))
                    .child(DialogContent::new().child(Input::new("name", &self.name).label("Name")))
                    .child(
                        DialogFooter::new().child(
                            Button::new("save", "Save")
                                .variant(ButtonVariant::Primary)
                                .on_click(|_, window, cx| close_dialog(window, cx)),
                        ),
                    ),
            )
    }
}
