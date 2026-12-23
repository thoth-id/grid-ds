use gpui::{IntoElement, div, prelude::*, px, relative};
use grid_gpui::{ActiveTheme, Carousel, StyledExt, tokens};

const PLANS: [(&str, &str); 4] = [
    ("Free", "R$ 0"),
    ("Pro", "R$ 29"),
    ("Team", "R$ 79"),
    ("Business", "R$ 199"),
];

pub fn example() -> impl IntoElement {
    let mut carousel = Carousel::new("plans")
        .label("Plans")
        .slide_width(relative(0.4));

    for (name, price) in PLANS {
        carousel = carousel.child(Plan { name, price });
    }

    div().w_full().max_w(px(560.0)).child(carousel)
}

#[derive(IntoElement)]
struct Plan {
    name: &'static str,
    price: &'static str,
}

impl gpui::RenderOnce for Plan {
    fn render(self, _window: &mut gpui::Window, cx: &mut gpui::App) -> impl IntoElement {
        div()
            .p(px(24.0))
            .child(div().text_style(tokens::TEXT_H3).child(self.name))
            .child(
                div()
                    .text_color(cx.theme().colors.ink_muted)
                    .child(format!("{} per month", self.price)),
            )
    }
}
