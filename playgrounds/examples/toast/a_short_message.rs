use gpui::IntoElement;
use grid_gpui::{Button, Toast};

pub fn example() -> impl IntoElement {
    Button::new("copy", "Copy link").on_click(|_, _, cx| {
        Toast::show(cx, "Link copied");
    })
}
