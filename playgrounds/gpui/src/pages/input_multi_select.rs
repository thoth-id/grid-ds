use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{IconName, InputMultiSelect, InputOption, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        teams: vec!["design".into(), "operations".into()],
        labels: vec!["bug".into(), "urgent".into()],
        reviewers: Vec::new(),
    })
    .into()
}

struct Page {
    teams: Vec<SharedString>,
    labels: Vec<SharedString>,
    reviewers: Vec<SharedString>,
}

fn teams() -> Vec<InputOption> {
    ["Design", "Engineering", "Finance", "Operations", "Legal", "Marketing", "Support", "Café"]
        .into_iter()
        .map(|team| InputOption::new(team.to_lowercase(), team))
        .collect()
}

fn accounts() -> Vec<InputOption> {
    vec![
        InputOption::new("itau", "Itaú checking")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("cash", "Cash drawer").group("Other"),
    ]
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, Vec<SharedString>),
) -> impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static {
    move |values, _, cx| {
        let values = values.clone();

        page.update(cx, |page, cx| {
            set(page, values);
            cx.notify();
        });
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let column = || div().flex().flex_col().flex_none().w(px(360.0)).gap(tokens::SPACE_4);

        div()
            .flex()
            .gap(px(24.0))
            .child(
                column().child(
                    InputMultiSelect::new("teams", teams())
                        .label("Teams")
                        .placeholder("Add teams")
                        .hint("Type to filter. Accents are ignored, so \"cafe\" finds Café.")
                        .default_open(true)
                        .value(self.teams.clone())
                        .on_value_change(on_change(page.clone(), |page, values| page.teams = values)),
                ),
            )
            .child(
                column()
                    .child(
                        InputMultiSelect::new("labels", [InputOption::new("bug", "Bug")])
                            .label("Labels")
                            .placeholder("Add or create labels")
                            .creatable(true)
                            .max(4)
                            .value(self.labels.clone())
                            .on_value_change(on_change(page.clone(), |page, values| page.labels = values)),
                    )
                    .child(
                        InputMultiSelect::new("owners", teams())
                            .label("Owners")
                            .locked(true)
                            .value(["finance", "support"]),
                    )
                    .child(
                        InputMultiSelect::new("reviewers", teams())
                            .label("Reviewers")
                            .placeholder("Add reviewers")
                            .error("Add at least one reviewer.")
                            .value(self.reviewers.clone())
                            .on_value_change(on_change(page, |page, values| page.reviewers = values)),
                    ),
            )
            .child(
                column().child(
                    InputMultiSelect::new("accounts", accounts())
                        .label("Accounts")
                        .placeholder("Add accounts")
                        .value(["itau", "cash"]),
                ),
            )
    }
}

const FILLED: [&str; 2] = ["empty", "filled"];
const STATES: [&str; 4] = ["default", "error", "locked", "disabled"];

fn specimen_teams() -> Vec<InputOption> {
    ["Design", "Engineering", "Finance", "Operations"]
        .into_iter()
        .map(|team| InputOption::new(team.to_lowercase(), team))
        .collect()
}

fn chosen(filled: bool) -> Vec<&'static str> {
    if filled { vec!["design", "finance"] } else { Vec::new() }
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &FILLED, cx, |fill, size| {
                div()
                    .w(px(280.0))
                    .child(
                        InputMultiSelect::new(("size", fill * 3 + size), specimen_teams())
                            .placeholder("Add teams")
                            .size([Size::Sm, Size::Md, Size::Lg][size])
                            .value(chosen(fill == 1)),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&FILLED, &STATES, cx, |state, fill| {
                div()
                    .w(px(280.0))
                    .child(
                        InputMultiSelect::new(("state", state * 2 + fill), specimen_teams())
                            .placeholder("Add teams")
                            .value(chosen(fill == 1))
                            .when(state == 1, |select| select.error("Something is wrong."))
                            .locked(state == 2)
                            .disabled(state == 3),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
