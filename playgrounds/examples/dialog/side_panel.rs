use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*};
use grid_gpui::{
    Button, ButtonVariant, Dialog, DialogContent, DialogFooter, DialogHeader, DialogSide,
    DialogTitle, InputCheckbox, close_dialog,
};

struct Filters {
    overdue: bool,
    paid: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Filters {
        overdue: false,
        paid: true,
    })
    .into()
}

impl Render for Filters {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (paid, overdue) = (cx.entity(), cx.entity());

        Dialog::new("filters")
            .side(DialogSide::Right)
            .label("Filters")
            .trigger(Button::new("filters-open", "Filters"))
            .child(DialogHeader::new().child(DialogTitle::new("Filters")))
            .child(
                DialogContent::new()
                    .child(
                        InputCheckbox::new("paid")
                            .label("Paid")
                            .checked(self.paid)
                            .on_checked_change(move |checked, _, cx| {
                                paid.update(cx, |filters, cx| {
                                    filters.paid = checked;
                                    cx.notify();
                                })
                            }),
                    )
                    .child(
                        InputCheckbox::new("overdue")
                            .label("Overdue")
                            .checked(self.overdue)
                            .on_checked_change(move |checked, _, cx| {
                                overdue.update(cx, |filters, cx| {
                                    filters.overdue = checked;
                                    cx.notify();
                                })
                            }),
                    ),
            )
            .child(
                DialogFooter::new().child(
                    Button::new("apply", "Apply")
                        .variant(ButtonVariant::Primary)
                        .on_click(|_, window, cx| close_dialog(window, cx)),
                ),
            )
    }
}
