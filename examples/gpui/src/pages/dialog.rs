use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{
    ActionTone, Button, ButtonVariant, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, close_dialog,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(
        Dialog::new("delete")
            .default_open(true)
            .label("Delete project?")
            .trigger(Button::new("open-delete", "Delete project"))
            .child(DialogHeader::new().child(DialogTitle::new("Delete project?")))
            .child(
                DialogContent::new().child(DialogDescription::new(
                    "This removes Q4 report and its 12 files. You cannot undo this.",
                )),
            )
            .child(
                DialogFooter::new()
                    .child(
                        Button::new("cancel", "Cancel")
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    )
                    .child(
                        Button::new("confirm", "Delete project")
                            .variant(ButtonVariant::Primary)
                            .tone(ActionTone::Danger)
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    ),
            ),
    )
}
