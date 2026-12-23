use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{PixPayload, PixPayment, PixStatus};

pub fn example() -> impl IntoElement {
    let code =
        PixPayload::new("pagamentos@example.com", "Example Store", "São Paulo").amount(349.9);

    div()
        .w_full()
        .max_w(px(720.0))
        .child(PixPayment::new("paid", code).status(PixStatus::Paid))
}
