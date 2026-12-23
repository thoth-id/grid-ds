use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState};

struct WithoutAVisibleLabel {
    search: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| WithoutAVisibleLabel {
        search: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for WithoutAVisibleLabel {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(320.0)).child(
            Input::new("search", &self.search)
                .aria_label("Search projects")
                .placeholder("Search projects")
                .hint("Name or client."),
        )
    }
}
