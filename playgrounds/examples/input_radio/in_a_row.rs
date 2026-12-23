use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Field, InputRadio, InputRadioOption, tokens};

struct InARow {
    chosen: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| InARow {
        chosen: "monthly".into(),
    })
    .into()
}

impl Render for InARow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = [
            InputRadioOption::new("monthly", "Monthly"),
            InputRadioOption::new("yearly", "Yearly"),
        ];

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Field::new().label("Billing").child(
                    InputRadio::new("billing")
                        .label("Billing")
                        .orientation(Axis::Horizontal)
                        .options(options)
                        .value(self.chosen.clone())
                        .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                            view.chosen = value.clone();
                            cx.notify();
                        })),
                ),
            )
    }
}
