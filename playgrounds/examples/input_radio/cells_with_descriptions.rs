use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{CheckLayout, Field, InputRadio, InputRadioOption, tokens};

struct CellsWithDescriptions {
    chosen: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| CellsWithDescriptions {
        chosen: "pro".into(),
    })
    .into()
}

impl Render for CellsWithDescriptions {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = [
            InputRadioOption::new("free", "Free").description("One project."),
            InputRadioOption::new("pro", "Pro").description("Unlimited projects."),
            InputRadioOption::new("team", "Team").description("Shared workspaces."),
        ];

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(640.0))
            .child(
                Field::new().label("Plan").child(
                    InputRadio::new("choice")
                        .label("Plan")
                        .layout(CheckLayout::Cells)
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
