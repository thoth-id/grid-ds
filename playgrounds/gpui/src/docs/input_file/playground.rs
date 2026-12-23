use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputFile, InputState, PickedFile};

const LABEL: &str = "Attachment";

const LAYOUTS: &[(&str, bool)] = &[("dropzone", false), ("button", true)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    button: bool,
    disabled: bool,
    images: bool,
    locked: bool,
    multiple: bool,
}

const INITIAL: Values = Values {
    button: false,
    disabled: false,
    images: false,
    locked: false,
    multiple: false,
};

#[derive(Default)]
struct Texts {
    hint: String,
    label: String,
}

struct Playground {
    files: Vec<PickedFile>,
    hint: Entity<InputState>,
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        files: Vec::new(),
        hint: playground::text_state("", window, cx),
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a file field with these values, without the ones that are the default.
/// The field has no accessible name of its own, so an empty label leaves the built-in texts.
fn code(values: &Values, texts: &Texts) -> String {
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [("label", &texts.label), ("hint", &texts.hint)] {
        if !text.is_empty() {
            call(format!(".{name}({text:?})"));
        }
    }

    if values.images {
        call(".accept([\"image/*\"])".to_string());
    }

    for (name, value) in [
        ("button", values.button),
        ("multiple", values.multiple),
        ("locked", values.locked),
        ("disabled", values.disabled),
    ] {
        if value {
            call(format!(".{name}(true)"));
        }
    }

    let imports = playground::use_grid(&["InputFile"]);

    format!(
        "{imports}\n\n// `files` is a Vec<PickedFile> of your view.\nInputFile::new(\"files\")\n    .value(files){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            hint: self.hint.read(cx).value().to_string(),
            label: self.label.read(cx).value().to_string(),
        };
        let mut field = InputFile::new("playground-file")
            .value(self.files.clone())
            .button(values.button)
            .multiple(values.multiple)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, files: &Vec<PickedFile>, _, cx| {
                view.files = files.clone();
                cx.notify();
            }));

        if values.images {
            field = field.accept(["image/*"]);
        }

        if !texts.label.is_empty() {
            field = field.label(texts.label.clone());
        }

        if !texts.hint.is_empty() {
            field = field.hint(texts.hint.clone());
        }

        let props = vec![
            playground::segmented(
                "layout",
                LAYOUTS,
                values.button,
                |view: &mut Self, value| view.values.button = value,
                cx,
            ),
            playground::switch(
                "multiple",
                values.multiple,
                false,
                |view: &mut Self, value| {
                    view.values.multiple = value;

                    if !value {
                        view.files.truncate(1);
                    }
                },
                cx,
            ),
            playground::switch(
                "images",
                values.images,
                false,
                |view: &mut Self, value| view.values.images = value,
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
        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("hint", &self.hint, cx),
        ];
        let is_changed = values != INITIAL
            || !self.files.is_empty()
            || texts.label != LABEL
            || !texts.hint.is_empty();

        playground::frame(
            "input-file-playground",
            div().w(px(360.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.files.clear();

                for (state, text) in [(&view.label, LABEL), (&view.hint, "")] {
                    state.update(cx, |state, cx| state.set_value(text, window, cx));
                }
            },
            code(&values, &texts),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let texts = Texts {
            label: LABEL.to_string(),
            ..Texts::default()
        };

        let code = code(&INITIAL, &texts);

        assert!(code.starts_with("use grid_gpui::InputFile;"));
        assert!(code.ends_with(".value(files)\n    .label(\"Attachment\")"));
    }

    #[test]
    fn changed_values_are_written() {
        let values = Values {
            button: true,
            images: true,
            multiple: true,
            ..INITIAL
        };

        let code = code(&values, &Texts::default());

        assert!(code.contains(".button(true)"));
        assert!(code.contains(".multiple(true)"));
        assert!(code.contains(".accept([\"image/*\"])"));
    }
}
