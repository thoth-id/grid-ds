use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{InputFile, PickedFile, tokens};

pub fn example() -> impl IntoElement {
    let file = PickedFile::new("contract.pdf", 48_000);

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w(px(360.0))
        .child(
            InputFile::new("contract")
                .label("Contract")
                .error("Attach the signed contract."),
        )
        .child(
            InputFile::new("signed")
                .label("Signed copy")
                .value([file.clone()])
                .locked(true),
        )
        .child(
            InputFile::new("old")
                .label("Old copy")
                .button(true)
                .value([file])
                .disabled(true),
        )
}
