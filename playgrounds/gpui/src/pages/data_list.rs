use super::{caption, column, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Badge, DataList, Tone, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Values", view: values },
];

fn values(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let block = |text, list: DataList| {
                div().w(px(480.0)).child(caption(text, cx)).child(list)
            };

            column().gap(tokens::SPACE_6).children([
                block(
                    "Text",
                    DataList::new()
                        .item("Name", "Marina Souza")
                        .item("Email", "marina@acme.com")
                        .item("Role", "Owner"),
                ),
                block(
                    "Badges",
                    DataList::new()
                        .item("Status", Badge::new("Paid").tone(Tone::Success).dot(true))
                        .item("Plan", Badge::new("Business"))
                        .item("Risk", Badge::new("Review").tone(Tone::Warning).dot(true)),
                ),
                block(
                    "Long values",
                    DataList::new()
                        .item(
                            "Address",
                            "Rua das Flores 1200, apartment 84, block B, Jardim Paulista, São Paulo",
                        )
                        .item(
                            "Notes",
                            "Delivery scheduled for Saturday, after 2 pm, at the lobby of block B",
                        ),
                ),
            ])
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(
                DataList::new()
                    .item("Client", "Acme Inc")
                    .item("Status", Badge::new("Paid").tone(Tone::Success).dot(true))
                    .item("Issued", "01 Dec 2026")
                    .item("Total", "R$ 1,240.00"),
            )
        },
        cx,
    )
}
