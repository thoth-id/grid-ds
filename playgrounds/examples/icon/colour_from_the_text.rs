use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*};
use grid_gpui::{ActiveTheme, Icon, IconName, tokens};

#[derive(IntoElement)]
struct Colours;

impl RenderOnce for Colours {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;
        let line = |color, text: &'static str| {
            div()
                .flex()
                .items_center()
                .gap(tokens::SPACE_1)
                .text_color(color)
                .child(Icon::new(IconName::Mail))
                .child(text)
        };

        div()
            .flex()
            .gap(tokens::SPACE_6)
            .child(line(colors.ink, "Ink"))
            .child(line(colors.ink_muted, "Muted"))
    }
}

pub fn example() -> impl IntoElement {
    Colours
}
