use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{
    BottomSheet, Button, ButtonVariant, InputRadio, InputRadioOption, close_dialog,
};

struct Sort {
    order: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sort {
        order: "newest".into(),
    })
    .into()
}

impl Render for Sort {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let sort = cx.entity();

        BottomSheet::new("sort", "Sort files")
            .trigger(Button::new("sort-button", "Sort"))
            .child(
                InputRadio::new("order")
                    .label("Order")
                    .options([
                        InputRadioOption::new("newest", "Newest first"),
                        InputRadioOption::new("oldest", "Oldest first"),
                        InputRadioOption::new("name", "By name"),
                    ])
                    .value(self.order.clone())
                    .on_value_change(move |value, _, cx| {
                        sort.update(cx, |sort, cx| {
                            sort.order = value.clone();
                            cx.notify();
                        })
                    }),
            )
            .footer(
                Button::new("apply", "Apply")
                    .variant(ButtonVariant::Primary)
                    .on_click(|_, window, cx| close_dialog(window, cx)),
            )
    }
}
