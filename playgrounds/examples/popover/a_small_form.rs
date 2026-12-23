use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, prelude::*};
use grid_gpui::{Button, Input, InputState, Popover};

struct Rename {
    name: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let name = cx.new(|cx| InputState::new(window, cx).with_value("report.pdf", window, cx));

    cx.new(|_| Rename { name }).into()
}

impl Render for Rename {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        Popover::new("rename")
            .label("Rename file")
            .trigger(Button::new("rename-button", "Rename"))
            .child(Input::new("name", &self.name).label("Name"))
    }
}
