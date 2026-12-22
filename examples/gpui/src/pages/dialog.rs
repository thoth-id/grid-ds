use super::{column, row};
use gpui::{AnyView, App, AppContext, Context, Window, prelude::*, px};
use grid_gpui::{
    ActionTone, Button, ButtonVariant, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogSide, DialogTitle, InputCheckbox, close_dialog,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        paid: true,
        overdue: false,
    })
    .into()
}

struct Page {
    paid: bool,
    overdue: bool,
}

impl Page {
    fn filters(
        &self,
        id: &'static str,
        label: &'static str,
        side: DialogSide,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let (paid, overdue) = (cx.entity(), cx.entity());

        Dialog::new(id)
            .side(side)
            .label("Filters")
            .trigger(Button::new(format!("{id}-open"), label))
            .child(DialogHeader::new().child(DialogTitle::new("Filters")))
            .child(
                DialogContent::new().child(
                    column()
                        .gap(px(16.0))
                        .child(
                            InputCheckbox::new(format!("{id}-paid"))
                                .label("Paid")
                                .checked(self.paid)
                                .on_checked_change(move |checked, _, cx| {
                                    paid.update(cx, |page, cx| {
                                        page.paid = checked;
                                        cx.notify();
                                    })
                                }),
                        )
                        .child(
                            InputCheckbox::new(format!("{id}-overdue"))
                                .label("Overdue")
                                .checked(self.overdue)
                                .on_checked_change(move |checked, _, cx| {
                                    overdue.update(cx, |page, cx| {
                                        page.overdue = checked;
                                        cx.notify();
                                    })
                                }),
                        ),
                ),
            )
            .child(
                DialogFooter::new()
                    .child(
                        Button::new(format!("{id}-reset"), "Reset")
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    )
                    .child(
                        Button::new(format!("{id}-apply"), "Apply")
                            .variant(ButtonVariant::Primary)
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    ),
            )
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        row()
            .child(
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
            .child(
                Dialog::new("saving")
                    .dismissible(false)
                    .label("Saving")
                    .trigger(Button::new("open-saving", "Not dismissible"))
                    .child(DialogHeader::new().child(DialogTitle::new("Finish saving")))
                    .child(DialogContent::new().child(DialogDescription::new(
                        "Esc and the scrim do nothing here. Only the button closes it.",
                    )))
                    .child(
                        DialogFooter::new().child(
                            Button::new("saving-done", "Done")
                                .variant(ButtonVariant::Primary)
                                .on_click(|_, window, cx| close_dialog(window, cx)),
                        ),
                    ),
            )
            .child(self.filters("right", "Right side", DialogSide::Right, cx))
            .child(self.filters("left", "Left side", DialogSide::Left, cx))
            .child(self.filters("bottom", "Bottom side", DialogSide::Bottom, cx))
    }
}
