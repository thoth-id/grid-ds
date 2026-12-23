use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputMultiSelect, InputOption};

struct CustomEmptyText {
    reviewers: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| CustomEmptyText {
        reviewers: Vec::new(),
    })
    .into()
}

impl Render for CustomEmptyText {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = [
            InputOption::new("ana", "Ana Souza"),
            InputOption::new("joao", "João Lima"),
            InputOption::new("maria", "Maria Costa"),
            InputOption::new("pedro", "Pedro Alves"),
        ];

        div().w(px(320.0)).child(
            InputMultiSelect::new("reviewers", options)
                .label("Reviewers")
                .empty("Nobody by that name")
                .value(self.reviewers.clone())
                .on_value_change(cx.listener(|view, value: &Vec<SharedString>, _, cx| {
                    view.reviewers = value.clone();
                    cx.notify();
                })),
        )
    }
}
