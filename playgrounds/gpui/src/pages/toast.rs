use super::{matrix, row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{Button, Size, Toast, Tone};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
];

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

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["title", "description", "action"],
                &["neutral", "info", "success", "warning", "danger"],
                cx,
                |row, column| {
                    Button::new(("show", row * 3 + column), "Show")
                        .size(Size::Sm)
                        .on_click(move |_, _, cx| {
                            let tone = [Tone::Neutral, Tone::Info, Tone::Success, Tone::Warning, Tone::Danger][row];
                            let toast_item = Toast::new("Invoice sent").tone(tone);

                            Toast::show(
                                cx,
                                match column {
                                    1 => toast_item.description("Acme Ltda will get it by email."),
                                    2 => toast_item.action("Undo", |_, _| {}),
                                    _ => toast_item,
                                },
                            );
                        })
                        .into_any_element()
                },
            )
        },
        cx,
    )
}
