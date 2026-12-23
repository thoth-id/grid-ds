use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputOption, InputSelect, Size, tokens};

fn plans() -> [InputOption; 4] {
    [
        InputOption::new("free", "Free"),
        InputOption::new("pro", "Pro"),
        InputOption::new("team", "Team"),
        InputOption::new("business", "Business"),
    ]
}

struct Sizes {
    small: Option<SharedString>,
    medium: Option<SharedString>,
    large: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sizes {
        small: Some("free".into()),
        medium: Some("free".into()),
        large: Some("free".into()),
    })
    .into()
}

impl Render for Sizes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSelect::new("small", plans())
                    .aria_label("Small")
                    .size(Size::Sm)
                    .value(self.small.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.small = Some(value.clone());
                        cx.notify();
                    })),
            )
            .child(
                InputSelect::new("medium", plans())
                    .aria_label("Medium")
                    .size(Size::Md)
                    .value(self.medium.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.medium = Some(value.clone());
                        cx.notify();
                    })),
            )
            .child(
                InputSelect::new("large", plans())
                    .aria_label("Large")
                    .size(Size::Lg)
                    .value(self.large.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.large = Some(value.clone());
                        cx.notify();
                    })),
            )
    }
}
