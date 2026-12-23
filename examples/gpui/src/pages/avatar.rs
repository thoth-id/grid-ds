use super::{matrix, row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{Avatar, Size};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
];

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["two words", "one word", "no name"], cx, |name, size| {
                let avatar = Avatar::new().size([Size::Sm, Size::Md, Size::Lg][size]);

                match name {
                    0 => avatar.name("Ana Souza"),
                    1 => avatar.name("Ana"),
                    _ => avatar,
                }
                .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            row()
                .child(Avatar::new().name("Ana Souza").size(Size::Sm))
                .child(Avatar::new().name("Bruno Lima"))
                .child(Avatar::new().name("Carla Dias").size(Size::Lg))
                .child(Avatar::new())
        },
        cx,
    )
}
