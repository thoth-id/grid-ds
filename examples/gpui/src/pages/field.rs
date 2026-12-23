use super::{column, matrix, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Field, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let (line, danger) = (cx.theme().colors.line_strong, cx.theme().colors.danger);

            matrix(&["default", "hint", "error"], &["label", "no label"], cx, |kind, state| {
                let mut field = Field::new();

                match state {
                    1 => field = field.hint("Shown on invoices."),
                    2 => field = field.error("Required."),
                    _ => {}
                }

                if kind == 0 {
                    field = field.label("Label");
                }

                let control = div()
                    .h(px(36.0))
                    .border_1()
                    .border_color(if state == 2 { danger } else { line });

                div().w(px(220.0)).child(field.child(control)).into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let (line, danger) = (cx.theme().colors.line_strong, cx.theme().colors.danger);
    let box_ = || div().h(px(36.0)).border_1().border_color(line);

    column()
        .w(px(320.0))
        .gap(tokens::SPACE_4)
        .child(Field::new().label("Label").child(box_()))
        .child(
            Field::new()
                .label("With a hint")
                .hint("Shown on invoices.")
                .child(box_()),
        )
        .child(
            Field::new()
                .label("With an error")
                .hint("Replaced by the error.")
                .error("A project with this name already exists.")
                // A control marks itself invalid; Field only places the message.
                .child(box_().border_color(danger)),
        )
        .child(Field::new().child(box_()).hint("Without a label."))
}
