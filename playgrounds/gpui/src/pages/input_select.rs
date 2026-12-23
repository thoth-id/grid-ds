use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{IconName, IconSource, InputOption, InputSelect, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        plan: Some("team".into()),
        country: Some("br".into()),
        currency: None,
        size: Some("free".into()),
    })
    .into()
}

struct Page {
    plan: Option<SharedString>,
    country: Option<SharedString>,
    currency: Option<SharedString>,
    size: Option<SharedString>,
}

fn plans() -> Vec<InputOption> {
    vec![
        InputOption::new("free", "Free"),
        InputOption::new("pro", "Pro"),
        InputOption::new("team", "Team"),
        InputOption::new("business", "Business"),
        InputOption::new("enterprise", "Enterprise").disabled(true),
    ]
}

fn accounts() -> Vec<InputOption> {
    vec![
        InputOption::new("itau", "Itaú checking")
            .description("Ana Souza, ends in 4821")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("nubank", "Nubank savings")
            .description("Ana Souza, ends in 0137")
            .keywords(["roxinho"])
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("cash", "Cash drawer")
            .group("Other")
            .icon(IconSource::node(|_| {
                div().font_family(tokens::FONT_MONO).text_size(px(11.0)).child("R$")
            })),
    ]
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let column = || div().flex().flex_col().flex_none().w(px(300.0)).gap(tokens::SPACE_4);
        let on_change = |page: gpui::Entity<Page>, set: fn(&mut Page, SharedString)| {
            move |value: &SharedString, _: &mut Window, cx: &mut App| {
                let value = value.clone();

                page.update(cx, |page, cx| {
                    set(page, value);
                    cx.notify();
                });
            }
        };

        div()
            .flex()
            .gap(px(24.0))
            .child(
                column().child(
                    InputSelect::new("plan", plans())
                        .label("Plan")
                        .value(self.plan.clone())
                        .default_open(true)
                        .on_value_change(on_change(page.clone(), |page, value| page.plan = Some(value))),
                ),
            )
            .child(
                column()
                    .child(
                        InputSelect::new(
                            "country",
                            [
                                InputOption::new("br", "Brazil"),
                                InputOption::new("pt", "Portugal"),
                                InputOption::new("us", "United States"),
                            ],
                        )
                        .label("Country")
                        .value(self.country.clone())
                        .on_value_change(on_change(page.clone(), |page, value| page.country = Some(value))),
                    )
                    .child(
                        InputSelect::new(
                            "currency",
                            [InputOption::new("brl", "Real"), InputOption::new("usd", "Dollar")],
                        )
                        .label("Currency")
                        .prefix("R$")
                        .placeholder("Choose a currency")
                        .value(self.currency.clone())
                        .on_value_change(on_change(page.clone(), |page, value| page.currency = Some(value))),
                    )
                    .child(
                        InputSelect::new("billing", plans())
                            .label("Billing plan")
                            .value(Some("pro"))
                            .locked(true)
                            .hint("Managed by your admin."),
                    )
                    .child(
                        InputSelect::new("region", [InputOption::new("sa", "South America")])
                            .label("Region")
                            .error("Pick a region."),
                    )
                    .child(
                        InputSelect::new("size", plans())
                            .label("Size")
                            .size(Size::Sm)
                            .value(self.size.clone())
                            .on_value_change(on_change(page, |page, value| page.size = Some(value))),
                    ),
            )
            .child(
                column().child(
                    InputSelect::new("account", accounts())
                        .label("Account")
                        .value(Some("nubank"))
                        .default_open(true),
                ),
            )
    }
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["empty", "filled"], cx, |fill, size| {
                div()
                    .w(px(220.0))
                    .child(
                        InputSelect::new(("size", fill * 3 + size), plans())
                            .size([Size::Sm, Size::Md, Size::Lg][size])
                            .placeholder("Choose a plan")
                            .value(if fill == 1 { Some("team") } else { None }),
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
            matrix(&["empty", "filled"], &["default", "error", "locked", "disabled", "prefix"], cx, |state, fill| {
                div()
                    .w(px(220.0))
                    .child(
                        InputSelect::new(("state", state * 2 + fill), plans())
                            .placeholder("Choose a plan")
                            .value(if fill == 1 { Some("team") } else { None })
                            .when(state == 1, |select| select.error("Something is wrong."))
                            .locked(state == 2)
                            .disabled(state == 3)
                            .when(state == 4, |select| select.prefix("Plan")),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
