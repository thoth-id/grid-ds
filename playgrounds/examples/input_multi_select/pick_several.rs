use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputMultiSelect, InputOption};

const TEAMS: [(&str, &str); 5] = [
    ("design", "Design"),
    ("engineering", "Engineering"),
    ("finance", "Finance"),
    ("legal", "Legal"),
    ("support", "Support"),
];

struct PickSeveral {
    teams: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickSeveral {
        teams: vec!["design".into()],
    })
    .into()
}

impl Render for PickSeveral {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = TEAMS.map(|(value, label)| InputOption::new(value, label));

        div().w(px(320.0)).child(
            InputMultiSelect::new("teams", options)
                .label("Teams")
                .placeholder("Add a team")
                .value(self.teams.clone())
                .on_value_change(cx.listener(|view, value: &Vec<SharedString>, _, cx| {
                    view.teams = value.clone();
                    cx.notify();
                })),
        )
    }
}
