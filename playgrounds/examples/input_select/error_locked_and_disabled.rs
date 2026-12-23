use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputOption, InputSelect, tokens};

fn plans() -> [InputOption; 4] {
    [
        InputOption::new("free", "Free"),
        InputOption::new("pro", "Pro"),
        InputOption::new("team", "Team"),
        InputOption::new("business", "Business"),
    ]
}

struct ErrorLockedAndDisabled {
    plan: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ErrorLockedAndDisabled {
        plan: None,
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSelect::new("plan", plans())
                    .label("Plan")
                    .placeholder("Choose a plan")
                    .error("Pick a plan.")
                    .value(self.plan.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.plan = Some(value.clone());
                        cx.notify();
                    })),
            )
            .child(
                InputSelect::new("billing", plans())
                    .label("Billing plan")
                    .hint("Managed by your admin.")
                    .value(Some("pro"))
                    .locked(true),
            )
            .child(
                InputSelect::new("old", plans())
                    .label("Old plan")
                    .value(Some("free"))
                    .disabled(true),
            )
    }
}
