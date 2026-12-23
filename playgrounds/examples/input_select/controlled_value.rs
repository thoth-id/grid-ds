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

struct ControlledValue {
    plan: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ControlledValue {
        plan: Some("team".into()),
    })
    .into()
}

impl Render for ControlledValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let chosen = self.plan.clone().unwrap_or_else(|| "none".into());

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSelect::new("plan", plans())
                    .label("Plan")
                    .value(self.plan.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.plan = Some(value.clone());
                        cx.notify();
                    })),
            )
            .child(format!("Chosen: {chosen}"))
    }
}
