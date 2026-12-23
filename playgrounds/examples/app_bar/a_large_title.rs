use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, AppBar, tokens};

struct ALargeTitle;

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ALargeTitle).into()
}

impl Render for ALargeTitle {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let orders = (1035..=1042)
            .rev()
            .map(|order| div().p(tokens::SPACE_4).child(format!("Order {order}")));
        let screen = AppBar::new("a-large-title", "Orders")
            .large(true)
            .children(orders);

        div()
            .w(px(360.0))
            .h(px(260.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(screen)
    }
}
