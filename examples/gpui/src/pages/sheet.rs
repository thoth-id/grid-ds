use super::{column, row};
use gpui::{AnyView, App, Context, Window, prelude::*, px};
use grid_gpui::{
    Button, ButtonVariant, DialogContent, DialogFooter, DialogHeader, DialogSide, DialogTitle,
    InputCheckbox, Sheet, close_dialog,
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
        open: bool,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let (paid, overdue) = (cx.entity(), cx.entity());

        Sheet::new(id)
            .side(side)
            .default_open(open)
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
            .child(self.filters("right", "Right sheet", DialogSide::Right, true, cx))
            .child(self.filters("left", "Left sheet", DialogSide::Left, false, cx))
            .child(self.filters("bottom", "Bottom sheet", DialogSide::Bottom, false, cx))
    }
}
