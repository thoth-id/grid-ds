use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputPhoto, PickedFile};

const ERROR: &str = "The photo is too dark.";
const PHOTO: &str = concat!(
    "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>",
    "<path fill='#b8c7d6' d='M0 0h640v480H0z'/>",
    "<circle cx='470' cy='130' r='50' fill='#e9d9a6'/>",
    "<path fill='#6f8a74' d='M0 330h640v150H0z'/>",
    "<path fill='#4d6652' d='M0 330l180-140 180 140z'/>",
    "</svg>",
);

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    error: bool,
    locked: bool,
    photo: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    error: false,
    locked: false,
    photo: false,
};

struct Playground {
    photo: Option<PickedFile>,
    values: Values,
}

fn sample() -> Option<PickedFile> {
    let path = std::env::temp_dir().join("grid-playground-photo.svg");

    std::fs::write(&path, PHOTO).ok()?;

    PickedFile::from_path(path)
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        photo: None,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a field with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = String::from("\n    .label(\"Profile photo\")\n    .value(photo.clone())");

    if values.error {
        calls.push_str(&format!("\n    .error({ERROR:?})"));
    }

    if values.locked {
        calls.push_str("\n    .locked(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    calls.push_str(
        "\n    .on_value_change(|photo, _, _| {\n        // Keep `photo` as the current one.\n    })",
    );

    let start = if values.photo {
        "a photo"
    } else {
        "None"
    };

    format!(
        "{}\n\n// `photo` is the `Option<PickedFile>` your view keeps. It starts as {start}.\n\n\
         InputPhoto::new(\"profile\"){calls}",
        playground::use_grid(&["InputPhoto"])
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let field = InputPhoto::new("playground-photo")
            .label("Profile photo")
            .value(self.photo.clone())
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(move |photo, _, cx| {
                view.update(cx, |view, cx| {
                    view.photo = photo.clone();
                    cx.notify();
                })
            })
            .when(values.error, |field| field.error(ERROR));
        let props = vec![
            playground::switch(
                "photo",
                values.photo,
                false,
                |view: &mut Self, value| {
                    view.values.photo = value;
                    view.photo = value.then(sample).flatten();
                },
                cx,
            ),
            playground::switch(
                "error",
                values.error,
                false,
                |view: &mut Self, value| view.values.error = value,
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| view.values.locked = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];

        playground::frame(
            "input-photo-playground",
            div().w_full().max_w(px(300.0)).child(field),
            props,
            Vec::new(),
            values != INITIAL || self.photo.is_some(),
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.photo = None;
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::InputPhoto;"));
        assert!(code.contains(".value(photo.clone())"));
        assert!(code.contains("It starts as None."));
        assert!(!code.contains(".locked("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".error("));
    }

    #[test]
    fn a_photo_already_there_is_said() {
        let code = code(&Values {
            photo: true,
            ..INITIAL
        });

        assert!(code.contains("It starts as a photo."));
    }
}
