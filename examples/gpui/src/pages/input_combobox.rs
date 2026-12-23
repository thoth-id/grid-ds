use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{IconName, IconSource, InputCombobox, InputOption, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        city: None,
        home: Some("rj".into()),
        branch: None,
    })
    .into()
}

struct Page {
    city: Option<SharedString>,
    home: Option<SharedString>,
    branch: Option<SharedString>,
}

fn cities() -> Vec<InputOption> {
    [
        ("sp", "São Paulo"),
        ("ssa", "Salvador"),
        ("stos", "Santos"),
        ("sl", "São Luís"),
        ("rj", "Rio de Janeiro"),
        ("bh", "Belo Horizonte"),
        ("cwb", "Curitiba"),
    ]
    .into_iter()
    .map(|(value, label)| InputOption::new(value, label))
    .collect()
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
        let on_change = |page: gpui::Entity<Page>, set: fn(&mut Page, Option<SharedString>)| {
            move |value: &Option<SharedString>, _: &mut Window, cx: &mut App| {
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
                    InputCombobox::new("city", cities())
                        .label("City")
                        .placeholder("Search a city")
                        .default_query("sa")
                        .default_open(true)
                        .value(self.city.clone())
                        .on_value_change(on_change(page.clone(), |page, value| page.city = value)),
                ),
            )
            .child(
                column()
                    .child(
                        InputCombobox::new("home", cities())
                            .label("Home city")
                            .value(self.home.clone())
                            .on_value_change(on_change(page.clone(), |page, value| page.home = value)),
                    )
                    .child(
                        InputCombobox::new("office", cities())
                            .label("Office")
                            .value(Some("cwb"))
                            .locked(true),
                    )
                    .child(
                        InputCombobox::new("branch", cities())
                            .label("Branch")
                            .placeholder("Search a city")
                            .error("Choose a branch.")
                            .value(self.branch.clone())
                            .on_value_change(on_change(page, |page, value| page.branch = value)),
                    ),
            )
            .child(
                column()
                    .child(
                        InputCombobox::new("account", accounts())
                            .label("Account")
                            .placeholder("Search an account"),
                    )
                    .child(
                        InputCombobox::new("private", accounts())
                            .label("Private account")
                            .value(Some("itau"))
                            .render_value(|_, _| "Itaú ••••")
                            .render_option(|option, _| {
                                format!("{} ••••", option.label().split(' ').next().unwrap_or(""))
                            }),
                    ),
            )
    }
}
