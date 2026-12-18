use super::still;
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Badge, DataList, Tone};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().max_w(px(480.0)).child(
                DataList::new()
                    .item("Client", "Acme Ltda")
                    .item("Status", Badge::new("Paid").tone(Tone::Success).dot(true))
                    .item("Issued", "01 Dec 2026")
                    .item("Total", "R$ 1.240,00"),
            )
        },
        cx,
    )
}
