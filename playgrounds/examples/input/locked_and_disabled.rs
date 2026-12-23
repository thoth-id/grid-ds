use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, tokens};

struct LockedAndDisabled {
    link: Entity<InputState>,
    plan: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let link = cx.new(|cx| InputState::new(window, cx).with_value("grid.app/p/42", window, cx));
    let plan = cx.new(|cx| InputState::new(window, cx).with_value("Free", window, cx));

    cx.new(|_| LockedAndDisabled { link, plan }).into()
}

impl Render for LockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Input::new("link", &self.link)
                    .label("Share link")
                    .hint("Select and copy it.")
                    .locked(true),
            )
            .child(Input::new("plan", &self.plan).label("Plan").disabled(true))
    }
}
