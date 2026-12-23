use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Field, InputRadio, InputRadioOption, tokens};

struct AShortList {
    chosen: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AShortList {
        chosen: "standard".into(),
    })
    .into()
}

impl Render for AShortList {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = [
            InputRadioOption::new("standard", "Standard"),
            InputRadioOption::new("express", "Express"),
            InputRadioOption::new("pickup", "Pickup"),
        ];

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Field::new().label("Delivery").child(
                    InputRadio::new("choice")
                        .label("Delivery")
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
