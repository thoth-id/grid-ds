use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Button, ButtonVariant, Group, Input, InputState, Orientation};

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    search: Entity<InputState>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            search: cx.new(|cx| InputState::new(window, cx)),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        column()
            .child(
                row().child(
                    Group::new("view")
                        .label("View")
                        .child(Button::new("day", "Day"))
                        .child(Button::new("week", "Week"))
                        .child(Button::new("month", "Month").variant(ButtonVariant::Primary)),
                ),
            )
            .child(
                row().child(
                    Group::new("search")
                        .label("Search")
                        .child(
                            div().w(px(220.0)).child(
                                Input::new("query", &self.search)
                                    .aria_label("Search invoices")
                                    .placeholder("Search invoices"),
                            ),
                        )
                        .child(Button::new("go", "Search").variant(ButtonVariant::Primary)),
                ),
            )
            .child(
                row().child(
                    Group::new("stack")
                        .label("Stack")
                        .orientation(Orientation::Vertical)
                        .child(Button::new("top", "Top"))
                        .child(Button::new("bottom", "Bottom")),
                ),
            )
    }
}
