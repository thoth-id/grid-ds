use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, tokens};

struct LabelHintAndError {
    project: Entity<InputState>,
    email: Entity<InputState>,
    workspace: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| LabelHintAndError {
        project: cx.new(|cx| InputState::new(window, cx)),
        email: cx.new(|cx| InputState::new(window, cx)),
        workspace: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for LabelHintAndError {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(320.0))
            .child(Input::new("project", &self.project).label("Project name"))
            .child(
                Input::new("email", &self.email)
                    .label("Billing email")
                    .hint("Invoices go to this address."),
            )
            .child(
                Input::new("workspace", &self.workspace)
                    .label("Workspace")
                    .hint("Replaced by the error.")
                    .error("A workspace with this name already exists."),
            )
    }
}
