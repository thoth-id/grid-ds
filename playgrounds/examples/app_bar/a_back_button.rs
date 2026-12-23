use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, AppBar, Button, tokens};

struct ABackButton {
    is_open: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ABackButton { is_open: false }).into()
}

impl Render for ABackButton {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let title = if self.is_open {
            "Order 1042"
        } else {
            "Orders"
        };
        let mut screen = AppBar::new("a-back-button", title);
        let content = if self.is_open {
            screen = screen.on_back(cx.listener(|view, _, _, cx| {
                view.is_open = false;
                cx.notify();
            }));

            div().child("Paid with Pix.")
        } else {
            let open = cx.listener(|view, _, _, cx| {
                view.is_open = true;
                cx.notify();
            });

            div()
                .flex()
                .child(Button::new("open", "Open order 1042").on_click(open))
        };

        div()
            .w(px(360.0))
            .h(px(180.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(screen.child(content.p(tokens::SPACE_4)))
    }
}
