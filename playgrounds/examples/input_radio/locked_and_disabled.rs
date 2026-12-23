use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Field, InputRadio, InputRadioOption, tokens};

fn delivery() -> [InputRadioOption; 3] {
    [
        InputRadioOption::new("standard", "Standard"),
        InputRadioOption::new("express", "Express"),
        InputRadioOption::new("pickup", "Pickup"),
    ]
}

struct LockedAndDisabled;

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LockedAndDisabled).into()
}

impl Render for LockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Field::new().label("Locked").child(
                    InputRadio::new("locked")
                        .label("Locked")
                        .options(delivery())
                        .value("express")
                        .locked(true),
                ),
            )
            .child(
                Field::new().label("Disabled").child(
                    InputRadio::new("disabled")
                        .label("Disabled")
                        .options(delivery())
                        .value("express")
                        .disabled(true),
                ),
            )
    }
}
