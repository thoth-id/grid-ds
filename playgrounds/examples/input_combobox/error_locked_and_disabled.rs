use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputCombobox, InputOption, tokens};

fn countries() -> [InputOption; 7] {
    [
        InputOption::new("br", "Brazil"),
        InputOption::new("ca", "Canada"),
        InputOption::new("ci", "Côte d'Ivoire"),
        InputOption::new("jp", "Japan"),
        InputOption::new("pt", "Portugal"),
        InputOption::new("gb", "United Kingdom"),
        InputOption::new("us", "United States"),
    ]
}

struct ErrorLockedAndDisabled {
    country: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ErrorLockedAndDisabled { country: None }).into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputCombobox::new("country", countries())
                    .label("Country")
                    .error("Pick a country.")
                    .value(self.country.clone())
                    .on_value_change(cx.listener(|view, value: &Option<SharedString>, _, cx| {
                        view.country = value.clone();
                        cx.notify();
                    })),
            )
            .child(
                InputCombobox::new("tax", countries())
                    .label("Tax country")
                    .value(Some("br"))
                    .locked(true),
            )
            .child(
                InputCombobox::new("old", countries())
                    .label("Old country")
                    .value(Some("pt"))
                    .disabled(true),
            )
    }
}
