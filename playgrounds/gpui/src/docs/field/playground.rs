use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Field, InputState, ToggleGroup, ToggleGroupItem};

const HINT: &str = "Who can open the project.";
const LABEL: &str = "Visibility";

#[derive(Default)]
struct Texts {
    error: String,
    hint: String,
    label: String,
}

struct Playground {
    error: Entity<InputState>,
    hint: Entity<InputState>,
    label: Entity<InputState>,
    visibility: Vec<SharedString>,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        error: playground::text_state("", window, cx),
        hint: playground::text_state(HINT, window, cx),
        label: playground::text_state(LABEL, window, cx),
        visibility: vec!["team".into()],
    })
    .into()
}

/// Returns the code of a field with these texts, without the empty ones.
fn code(texts: &Texts) -> String {
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [
        ("label", &texts.label),
        ("hint", &texts.hint),
        ("error", &texts.error),
    ] {
        if !text.is_empty() {
            call(format!(".{name}({text:?})"));
        }
    }

    call(".child(control)".to_string());

    let imports = playground::use_grid(&["Field"]);

    format!("{imports}\n\n// `control` is your own element, with its own accessible name.\nField::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let texts = Texts {
            error: self.error.read(cx).value().to_string(),
            hint: self.hint.read(cx).value().to_string(),
            label: self.label.read(cx).value().to_string(),
        };
        let name = if texts.label.is_empty() {
            LABEL.to_string()
        } else {
            texts.label.clone()
        };
        let toggles = ToggleGroup::new("playground-visibility")
            .label(name)
            .multiple(false)
            .items([
                ToggleGroupItem::new("private", "Private"),
                ToggleGroupItem::new("team", "Team"),
                ToggleGroupItem::new("public", "Public"),
            ])
            .value(self.visibility.clone())
            .on_value_change({
                let view = cx.entity();

                move |values: &[SharedString], _, cx| {
                    view.update(cx, |view, cx| {
                        view.visibility = values.to_vec();
                        cx.notify();
                    });
                }
            });
        let mut field = Field::new();

        if !texts.label.is_empty() {
            field = field.label(texts.label.clone());
        }

        if !texts.hint.is_empty() {
            field = field.hint(texts.hint.clone());
        }

        if !texts.error.is_empty() {
            field = field.error(texts.error.clone());
        }

        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("hint", &self.hint, cx),
            playground::text("error", &self.error, cx),
        ];
        let is_changed = texts.label != LABEL
            || texts.hint != HINT
            || !texts.error.is_empty()
            || self.visibility != ["team"];

        playground::frame(
            "field-playground",
            div().w(px(280.0)).child(field.child(div().child(toggles))),
            Vec::new(),
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.visibility = vec!["team".into()];

                for (state, text) in [(&view.label, LABEL), (&view.hint, HINT), (&view.error, "")] {
                    state.update(cx, |state, cx| state.set_value(text, window, cx));
                }
            },
            code(&texts),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_texts_are_left_out_of_the_code() {
        let code = code(&Texts::default());

        assert!(code.starts_with("use grid_gpui::Field;"));
        assert!(code.ends_with("Field::new()\n    .child(control)"));
    }

    #[test]
    fn texts_are_written_as_rust_strings() {
        let texts = Texts {
            error: "Not \"that\" one.".to_string(),
            label: LABEL.to_string(),
            ..Texts::default()
        };

        let code = code(&texts);

        assert!(code.contains(".label(\"Visibility\")"));
        assert!(code.contains(".error(\"Not \\\"that\\\" one.\")"));
    }
}
