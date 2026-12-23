use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputColor, tokens};

struct ErrorLockedAndDisabled {
    accent: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ErrorLockedAndDisabled {
        accent: "#157030".into(),
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let accent = InputColor::new("accent")
            .label("Accent")
            .value(self.accent.clone())
            .error("Too close to the background.")
            .on_value_change(move |colour, _, cx| {
                view.update(cx, |view, cx| {
                    view.accent = colour.clone();
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(300.0))
            .child(accent)
            .child(
                InputColor::new("brand")
                    .label("Brand colour")
                    .value("#6b3fa0")
                    .hint("Managed by the workspace.")
                    .locked(true),
            )
            .child(
                InputColor::new("text")
                    .label("Text colour")
                    .value("#111111")
                    .disabled(true),
            )
    }
}
