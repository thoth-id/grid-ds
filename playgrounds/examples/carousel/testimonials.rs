use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Carousel, Quote};

const QUOTES: [(&str, &str); 3] = [
    ("Ana Souza", "We close the month in a day."),
    ("Bruno Lima", "The team found its way without training."),
    ("Carla Dias", "Refunds take two clicks now."),
];

#[derive(IntoElement)]
struct Testimonials;

impl RenderOnce for Testimonials {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let muted = cx.theme().colors.ink_muted;
        let mut carousel = Carousel::new("quotes").label("What customers say");

        for (author, text) in QUOTES {
            let author = div().text_color(muted).child(author);

            carousel = carousel.child(div().p(px(24.0)).child(Quote::new(text)).child(author));
        }

        div().w_full().max_w(px(560.0)).child(carousel)
    }
}

pub fn example() -> impl IntoElement {
    Testimonials
}
