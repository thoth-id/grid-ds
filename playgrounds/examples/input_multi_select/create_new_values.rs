use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputMultiSelect, InputOption};

struct CreateNewValues {
    tags: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| CreateNewValues { tags: Vec::new() }).into()
}

impl Render for CreateNewValues {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = [
            InputOption::new("bug", "Bug"),
            InputOption::new("feature", "Feature"),
            InputOption::new("docs", "Docs"),
            InputOption::new("chore", "Chore"),
        ];

        div().w(px(320.0)).child(
            InputMultiSelect::new("tags", options)
                .label("Tags")
                .creatable(true)
                .placeholder("Type and press Enter")
                .value(self.tags.clone())
                .on_value_change(cx.listener(|view, value: &Vec<SharedString>, _, cx| {
                    view.tags = value.clone();
                    cx.notify();
                })),
        )
    }
}
