use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Alert, AlertContent, Tone, tokens};

pub fn example() -> impl IntoElement {
    let alert = |tone, text| Alert::new().tone(tone).child(AlertContent::new(text));

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .w_full()
        .child(alert(Tone::Neutral, "Prices include taxes."))
        .child(alert(Tone::Info, "Exports cover the last 12 months."))
        .child(alert(Tone::Success, "Your domain is verified."))
        .child(alert(Tone::Warning, "Your card expires this month."))
        .child(alert(Tone::Danger, "The payment failed. Try another card."))
}
