use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{InputPhoto, PickedFile};

const PHOTO: &str = concat!(
    "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>",
    "<path fill='#b8c7d6' d='M0 0h640v480H0z'/>",
    "<circle cx='470' cy='130' r='50' fill='#e9d9a6'/>",
    "<path fill='#6f8a74' d='M0 330h640v150H0z'/>",
    "<path fill='#4d6652' d='M0 330l180-140 180 140z'/>",
    "</svg>",
);

struct APhotoAlreadyTaken {
    photo: Option<PickedFile>,
}

/// Writes the picture to the temporary folder, since a `PickedFile` is a file on disk.
fn sample() -> Option<PickedFile> {
    let path = std::env::temp_dir().join("grid-delivery-photo.svg");

    std::fs::write(&path, PHOTO).ok()?;

    PickedFile::from_path(path)
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| APhotoAlreadyTaken { photo: sample() }).into()
}

impl Render for APhotoAlreadyTaken {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        InputPhoto::new("delivery")
            .label("Delivery photo")
            .value(self.photo.clone())
            .on_value_change(move |photo, _, cx| {
                view.update(cx, |view, cx| {
                    view.photo = photo.clone();
                    cx.notify();
                })
            })
    }
}
