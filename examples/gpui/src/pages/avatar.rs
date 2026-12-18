use super::{row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{Avatar, Size};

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
