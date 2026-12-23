use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{Button, Toast, Tone};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    Toast::show(
        cx,
        Toast::new("Invoice sent")
            .description("Acme Ltda will get it by email.")
            .tone(Tone::Success)
            .persistent(),
    );
    Toast::show(
        cx,
        Toast::new("Project archived")
            .action("Undo", |_, _| {})
            .persistent(),
    );

    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(Button::new("show", "Show toast").on_click(|_, _, cx| {
        Toast::show(cx, "Saved");
    }))
}
