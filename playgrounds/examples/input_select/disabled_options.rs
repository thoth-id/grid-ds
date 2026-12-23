use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputOption, InputSelect, tokens};

fn plans() -> [InputOption; 5] {
    [
        InputOption::new("free", "Free"),
        InputOption::new("pro", "Pro"),
        InputOption::new("team", "Team"),
        InputOption::new("business", "Business"),
        InputOption::new("enterprise", "Enterprise").disabled(true),
    ]
}

struct DisabledOptions {
    plan: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| DisabledOptions {
        plan: Some("pro".into()),
    })
    .into()
}

impl Render for DisabledOptions {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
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
    }
}
