use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, Image, ImageFormat, IntoElement, Render,
    SharedString, Window, prelude::*,
};
use grid_gpui::{Avatar, InputState, Size};
use std::sync::Arc;

const NAME: &str = "Ana Souza";
const PHOTO: &str = concat!(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>",
    "<path fill='#8fa3b8' d='M0 0h40v40H0z'/>",
    "<circle cx='20' cy='16' r='8' fill='#33414f'/>",
    "<path fill='#33414f' d='M6 40a14 14 0 0 1 28 0z'/>",
    "</svg>",
);

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    picture: bool,
    size: Size,
}

const INITIAL: Values = Values {
    picture: false,
    size: Size::Md,
};

struct Playground {
    name: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        name: playground::text_state(NAME, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of an avatar with these values, without the ones that are the default.
fn code(values: &Values, name: &str) -> String {
    let mut names = vec!["Avatar"];
    let mut calls = String::new();

    if !name.is_empty() {
        calls.push_str(&format!("\n    .name({name:?})"));
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if values.picture {
        calls.push_str("\n    .src(\"photos/ana.png\")");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nAvatar::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let name: SharedString = self.name.read(cx).value();
        let photo = values
            .picture
            .then(|| Arc::new(Image::from_bytes(ImageFormat::Svg, PHOTO.into())));
        let avatar = Avatar::new()
            .size(values.size)
            .when(!name.is_empty(), |avatar| avatar.name(name.clone()))
            .when_some(photo, |avatar, photo| avatar.src(photo));
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::switch(
                "picture",
                values.picture,
                false,
                |view: &mut Self, value| view.values.picture = value,
                cx,
            ),
        ];
        let text = vec![playground::text("name", &self.name, cx)];
        let is_changed = values != INITIAL || name != NAME;

        playground::frame(
            "avatar-playground",
            avatar,
            props,
            text,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.name
                    .update(cx, |name, cx| name.set_value(NAME, window, cx));
            },
            code(&values, &name),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        assert_eq!(code(&INITIAL, ""), "use grid_gpui::Avatar;\n\nAvatar::new()");
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            picture: true,
            size: Size::Lg,
        };

        let code = code(&values, NAME);

        assert!(code.starts_with("use grid_gpui::{Avatar, Size};"));
        assert!(code.contains(".name(\"Ana Souza\")"));
        assert!(code.contains(".size(Size::Lg)"));
        assert!(code.contains(".src("));
    }
}
