use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, tokens};

struct LabelAndHint {
    project: Entity<InputState>,
    slug: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let project = cx.new(|cx| InputState::new(window, cx).with_value("Q4 report", window, cx));
    let slug = cx.new(|cx| InputState::new(window, cx));

    cx.new(|_| LabelAndHint { project, slug }).into()
}

impl Render for LabelAndHint {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Input::new("project", &self.project)
                    .label("Project name")
                    .hint("Shown on invoices."),
            )
            .child(
                Input::new("slug", &self.slug)
                    .label("Slug")
                    .placeholder("q4-report"),
            )
    }
}
