use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{CheckLayout, Field, InputCheckbox, InputCheckboxOption, tokens};

struct CellsWithDescriptions {
    chosen: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| CellsWithDescriptions {
        chosen: vec!["backups".into()],
    })
    .into()
}

impl Render for CellsWithDescriptions {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let addons = [
            InputCheckboxOption::new("backups", "Backups")
                .description("Daily copies, kept for 30 days."),
            InputCheckboxOption::new("audit", "Audit log").description("Who changed what, and when."),
        ];

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(480.0))
            .child(
                Field::new().label("Add-ons").child(
                    InputCheckbox::new("addons")
                        .label("Add-ons")
                        .layout(CheckLayout::Cells)
                        .options(addons)
                        .value(self.chosen.clone())
                        .on_value_change(cx.listener(|view, values: &[SharedString], _, cx| {
                            view.chosen = values.to_vec();
                            cx.notify();
                        })),
                ),
            )
    }
}
