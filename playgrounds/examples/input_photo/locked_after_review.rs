use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{InputPhoto, PickedFile};
use std::sync::LazyLock;

const PHOTO: &str = concat!(
    "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>",
    "<path fill='#b8c7d6' d='M0 0h640v480H0z'/>",
    "<circle cx='470' cy='130' r='50' fill='#e9d9a6'/>",
    "<path fill='#6f8a74' d='M0 330h640v150H0z'/>",
    "<path fill='#4d6652' d='M0 330l180-140 180 140z'/>",
    "</svg>",
);

static SAMPLE: LazyLock<Option<PickedFile>> = LazyLock::new(sample);

/// Writes the picture to the temporary folder, since a `PickedFile` is a file on disk.
fn sample() -> Option<PickedFile> {
    let path = std::env::temp_dir().join("grid-inspection-photo.svg");

    std::fs::write(&path, PHOTO).ok()?;

    PickedFile::from_path(path)
}

pub fn example() -> impl IntoElement {
    div().w_full().child(
        InputPhoto::new("inspection")
            .label("Inspection photo")
            .hint("Locked after review.")
            .value(SAMPLE.clone())
            .locked(true),
    )
}
