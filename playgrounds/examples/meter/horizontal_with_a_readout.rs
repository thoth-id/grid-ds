use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Meter, Orientation, tokens};

pub fn example() -> impl IntoElement {
    let rows = [
        ("Mic", "Mic level", -9.0),
        ("System", "System level", -21.0),
        ("Music", "Music level", -36.0),
    ]
    .map(|(name, label, level)| {
        let meter = Meter::new(label)
            .label(label)
            .orientation(Orientation::Horizontal)
            .value(level);

        div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(div().w(px(56.0)).child(name))
            .child(meter)
            .child(div().font_family(tokens::FONT_MONO).child(format!("{level} dB")))
    });

    div().flex().flex_col().gap(tokens::SPACE_3).children(rows)
}
