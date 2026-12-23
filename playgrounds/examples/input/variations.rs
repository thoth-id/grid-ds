use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputEmail, InputPassword, InputSearch, InputState, InputTextArea, tokens};

struct Variations {
    email: Entity<InputState>,
    password: Entity<InputState>,
    search: Entity<InputState>,
    notes: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let email = cx.new(|cx| InputState::new(window, cx));
    let password = cx.new(|cx| InputState::new(window, cx).with_value("secret123", window, cx));
    let search = cx.new(|cx| InputState::new(window, cx));
    let notes = cx.new(|cx| InputState::multi_line(window, cx));

    cx.new(|_| Variations {
        email,
        password,
        search,
        notes,
    })
    .into()
}

impl Render for Variations {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputEmail::new("email", &self.email)
                    .label("Email")
                    .placeholder("name@company.com"),
            )
            .child(
                InputPassword::new("password", &self.password)
                    .label("Password"),
            )
            .child(
                InputSearch::new("search", &self.search)
                    .label("Search")
                    .placeholder("Search invoices"),
            )
            .child(
                InputTextArea::new("notes", &self.notes)
                    .label("Notes")
                    .placeholder("Anything the team should know"),
            )
    }
}
