use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, tokens};

struct ErrorLockedAndDisabled {
    seats: Entity<InputState>,
    projects: Entity<InputState>,
    retries: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let seats = cx.new(|cx| InputState::new(window, cx));
    let projects = cx.new(|cx| InputState::new(window, cx));
    let retries = cx.new(|cx| InputState::new(window, cx));
    projects.update(cx, |state, cx| state.set_number(Some(5.0), window, cx));
    retries.update(cx, |state, cx| state.set_number(Some(3.0), window, cx));

    cx.new(|_| ErrorLockedAndDisabled {
        seats,
        projects,
        retries,
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputNumber::new("seats", &self.seats)
                    .label("Seats")
                    .min(1.0)
                    .error("Pick at least one seat."),
            )
            .child(
                InputNumber::new("projects", &self.projects)
                    .label("Projects")
                    .hint("Set by your plan.")
                    .locked(true),
            )
            .child(
                InputNumber::new("retries", &self.retries)
                    .label("Retries")
                    .disabled(true),
            )
    }
}
