use super::{column, matrix, row, still};
use gpui::{AnyView, App, AppContext, Context, Window, prelude::*, px};
use grid_gpui::{
    ActionTone, Button, ButtonVariant, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogSide, DialogTitle, InputCheckbox, close_dialog,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "Sides", view: sides },
];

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

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["360", "480", "640"], &["dismissible", "not dismissible"], cx, |kind, size| {
                let width = [360.0, 480.0, 640.0][size];

                Dialog::new(("size", kind * 3 + size))
                    .dismissible(kind == 0)
                    .width(px(width))
                    .label("Delete project?")
                    .trigger(Button::new(("size-open", kind * 3 + size), "Open"))
                    .child(DialogHeader::new().child(DialogTitle::new("Delete project?")))
                    .child(DialogContent::new().child(DialogDescription::new(
                        "This removes Q4 report and its 12 files. You cannot undo this.",
                    )))
                    .child(
                        DialogFooter::new()
                            .child(
                                Button::new(("size-cancel", kind * 3 + size), "Cancel")
                                    .on_click(|_, window, cx| close_dialog(window, cx)),
                            )
                            .child(
                                Button::new(("size-confirm", kind * 3 + size), "Delete project")
                                    .variant(ButtonVariant::Primary)
                                    .tone(ActionTone::Danger)
                                    .on_click(|_, window, cx| close_dialog(window, cx)),
                            ),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sides(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["left", "right", "bottom"], &["default", "no close"], cx, |kind, column| {
                let id = kind * 3 + column;
                let side = [DialogSide::Left, DialogSide::Right, DialogSide::Bottom][column];

                Dialog::new(("side", id))
                    .side(side)
                    .show_close(kind == 0)
                    .label("Filters")
                    .trigger(Button::new(("side-open", id), "Open"))
                    .child(DialogHeader::new().child(DialogTitle::new("Filters")))
                    .child(
                        DialogContent::new()
                            .child(InputCheckbox::new(("side-paid", id)).label("Paid").checked(true)),
                    )
                    .child(
                        DialogFooter::new().child(
                            Button::new(("side-apply", id), "Apply")
                                .variant(ButtonVariant::Primary)
                                .on_click(|_, window, cx| close_dialog(window, cx)),
                        ),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
