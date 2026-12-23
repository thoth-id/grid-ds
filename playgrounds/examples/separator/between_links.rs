use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Link, Orientation, Separator, tokens};

pub fn example() -> impl IntoElement {
    let link = |text: &'static str| Link::new(text, text).href("https://example.com");
    let line = || Separator::new().orientation(Orientation::Vertical);

    div()
        .flex()
        .gap(tokens::SPACE_3)
        .h(px(28.0))
        .child(link("Docs"))
        .child(line())
        .child(link("Support"))
        .child(line())
        .child(link("Pricing"))
}
