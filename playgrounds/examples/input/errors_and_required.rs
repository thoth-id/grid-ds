use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, tokens};

struct ErrorsAndRequired {
    client: Entity<InputState>,
    project: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let client = cx.new(|cx| InputState::new(window, cx));
    let project = cx.new(|cx| InputState::new(window, cx).with_value("Q4 report", window, cx));

    cx.new(|_| ErrorsAndRequired {
        client,
        project,
    })
    .into()
}

impl Render for ErrorsAndRequired {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Input::new("client", &self.client)
                    .label("Client")
                    .placeholder("Cannot be empty")
                    .required(true),
            )
            .child(
                Input::new("project", &self.project)
                    .label("Project name")
                    .error("A project with this name already exists."),
            )
    }
}
