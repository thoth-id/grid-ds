use gpui::{Image, ImageFormat, IntoElement, div, prelude::*};
use grid_gpui::{Avatar, Size, tokens};
use std::sync::Arc;

const PHOTO: &str = concat!(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>",
    "<path fill='#8fa3b8' d='M0 0h40v40H0z'/>",
    "<circle cx='20' cy='16' r='8' fill='#33414f'/>",
    "<path fill='#33414f' d='M6 40a14 14 0 0 1 28 0z'/>",
    "</svg>",
);

pub fn example() -> impl IntoElement {
    let photo = Arc::new(Image::from_bytes(ImageFormat::Svg, PHOTO.into()));
    let broken = Arc::new(Image::from_bytes(ImageFormat::Png, b"broken".to_vec()));

    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Avatar::new().name("Ana Souza").size(Size::Lg).src(photo))
        .child(Avatar::new().name("Bruno Lima").size(Size::Lg).src(broken))
}
