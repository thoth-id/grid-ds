use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{PixPayload, PixPayment};

pub fn example() -> impl IntoElement {
    let code = PixPayload::new("pagamentos@example.com", "Example Store", "São Paulo")
        .description("Donation");

    div()
        .w_full()
        .max_w(px(720.0))
        .child(PixPayment::new("donation", code))
}
