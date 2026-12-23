use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Field, InputCheckbox, InputCheckboxOption, tokens};

struct AGroupOfOptions {
    chosen: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AGroupOfOptions {
        chosen: vec!["email".into()],
    })
    .into()
}

impl Render for AGroupOfOptions {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let channels = [
            InputCheckboxOption::new("email", "Email"),
            InputCheckboxOption::new("sms", "SMS"),
            InputCheckboxOption::new("push", "Push").disabled(true),
        ];

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Field::new().label("Notify me by").child(
                    InputCheckbox::new("channels")
                        .label("Notify me by")
                        .options(channels)
                        .value(self.chosen.clone())
                        .on_value_change(cx.listener(|view, values: &[SharedString], _, cx| {
                            view.chosen = values.to_vec();
                            cx.notify();
                        })),
                ),
            )
    }
}
