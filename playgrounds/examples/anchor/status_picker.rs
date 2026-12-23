use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Anchor, Button, ButtonVariant, OpenHandle, tokens};

struct Status {
    panel: OpenHandle,
    status: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let panel = OpenHandle::new(cx);

    cx.new(|_| Status {
        panel,
        status: "Available",
    })
    .into()
}

impl Render for Status {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let choices = ["Available", "Busy", "Away"].map(|item| {
            let (view, panel) = (cx.entity(), self.panel.clone());

            Button::new(item, item)
                .variant(ButtonVariant::Ghost)
                .on_click(move |_, window, cx| {
                    view.update(cx, |status, cx| {
                        status.status = item;
                        cx.notify();
                    });
                    panel.close(window, cx);
                })
        });
        let colors = &cx.theme().colors;

        Anchor::new("status")
            .handle(&self.panel)
            .label("Status")
            .trigger(Button::new(
                "status-trigger",
                format!("Status: {}", self.status),
            ))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .w(px(180.0))
                    .p(tokens::SPACE_2)
                    .border_1()
                    .border_color(colors.line_strong)
                    .bg(colors.bg)
                    .children(choices),
            )
    }
}
