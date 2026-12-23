use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Button, ButtonVariant, Group, Input, InputState};

struct Search {
    query: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let query = cx.new(|cx| InputState::new(window, cx));

    cx.new(|_| Search { query }).into()
}

impl Render for Search {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        Group::new("search")
            .label("Search")
            .child(
                div()
                    .w(px(220.0))
                    .child(
                        Input::new("query", &self.query)
                            .aria_label("Search invoices")
                            .placeholder("Search invoices"),
                    ),
            )
            .child(Button::new("submit", "Search").variant(ButtonVariant::Primary))
    }
}
