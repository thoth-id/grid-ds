//! A page per component, to compare with the previews of the React package.
//!
//! cargo run --example gallery
//! cargo run --example gallery -- --shot button.png --page button --dark --density compact
//!
//! With --shot, `--do` runs steps before the picture, such as
//! --do "click 40,20; keys tab enter; hover 100,60; wait 300".

mod pages;
mod shot;

use gpui::{
    AnyView, App, AppContext, Bounds, Context, Entity, IntoElement, Render, Result, Window,
    WindowBounds, WindowOptions, div, prelude::*, px, size,
};
use gpui_base::Root;
use grid_gpui::{
    ActiveTheme, Appearance, Button, ButtonVariant, Density, Size, StyledExt, Theme, tokens,
};
use pages::{PAGES, Page};

struct Gallery {
    page: &'static Page,
    view: AnyView,
}

impl Gallery {
    fn new(page: &'static Page, window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            page,
            view: (page.view)(window, cx),
        }
    }

    fn open(&mut self, page: &'static Page, window: &mut Window, cx: &mut Context<Self>) {
        self.page = page;
        self.view = (page.view)(window, cx);
        cx.notify();
    }
}

impl Render for Gallery {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let links = PAGES.iter().map(|page| {
            let variant = if page.name == self.page.name {
                ButtonVariant::Primary
            } else {
                ButtonVariant::Ghost
            };

            Button::new(page.name, page.name)
                .size(Size::Sm)
                .variant(variant)
                .on_click(cx.listener(move |gallery, _, window, cx| gallery.open(page, window, cx)))
        });

        div()
            .size_full()
            .flex()
            .bg(colors.bg)
            .text_color(colors.ink)
            .text_style(tokens::TEXT_BODY)
            .child(
                div()
                    .id("pages")
                    .flex()
                    .flex_col()
                    .flex_none()
                    .items_start()
                    .h_full()
                    .w(px(200.0))
                    .p(tokens::SPACE_3)
                    .overflow_y_scroll()
                    .border_r_1()
                    .border_color(colors.line)
                    .children(links),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(theme_controls(cx))
                    .child(
                        div()
                            .id("page")
                            .flex_1()
                            .min_h_0()
                            .overflow_y_scroll()
                            .p(tokens::SPACE_4)
                            .child(self.view.clone()),
                    ),
            )
    }
}

fn theme_controls(cx: &App) -> impl IntoElement {
    let Theme {
        appearance,
        density,
        ..
    } = *cx.theme();
    let (next, label) = match appearance {
        Appearance::Light => (Appearance::Dark, "Use dark theme"),
        Appearance::Dark => (Appearance::Light, "Use light theme"),
    };

    div()
        .flex()
        .flex_none()
        .gap(tokens::SPACE_2)
        .p(tokens::SPACE_3)
        .border_b_1()
        .border_color(cx.theme().colors.line)
        .child(
            Button::new("appearance", label)
                .size(Size::Sm)
                .on_click(move |_, _, cx| Theme::new(next, density).apply(cx)),
        )
        .children(
            [Density::Compact, Density::Default, Density::Comfortable].map(|option| {
                let variant = if option == density {
                    ButtonVariant::Primary
                } else {
                    ButtonVariant::Secondary
                };

                Button::new(format!("density-{option:?}"), format!("{option:?}"))
                    .size(Size::Sm)
                    .variant(variant)
                    .on_click(move |_, _, cx| Theme::new(appearance, option).apply(cx))
            }),
        )
}

fn root(view: impl Into<AnyView>, window: &mut Window, cx: &mut App) -> Entity<Root> {
    let view = view.into();

    cx.new(|cx| Root::new(view, window, cx))
}

fn main() -> Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let value_of = |flag: &str| {
        let index = args.iter().position(|arg| arg == flag)?;

        args.get(index + 1).map(String::as_str)
    };
    let appearance = if args.iter().any(|arg| arg == "--dark") {
        Appearance::Dark
    } else {
        Appearance::Light
    };
    let density = match value_of("--density") {
        Some("compact") => Density::Compact,
        Some("comfortable") => Density::Comfortable,
        _ => Density::Default,
    };
    let theme = Theme::new(appearance, density);
    let page = match value_of("--page") {
        Some(name) => PAGES
            .iter()
            .find(|page| page.name == name)
            .unwrap_or_else(|| panic!("no page named {name}")),
        None => &PAGES[0],
    };

    if let Some(path) = value_of("--shot") {
        return shot::take(path, page, theme, value_of("--do").unwrap_or_default());
    }

    gpui_platform::application().run(move |cx| {
        grid_gpui::init(theme, cx).expect("the Grid fonts load");

        let bounds = Bounds::centered(None, size(px(1120.0), px(760.0)), cx);
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(bounds)),
            ..Default::default()
        };
        cx.open_window(options, move |window, cx| {
            let gallery = cx.new(|cx| Gallery::new(page, window, cx));

            root(gallery, window, cx)
        })
        .detach_and_log_err(cx);
        cx.activate(true);
    });

    Ok(())
}
