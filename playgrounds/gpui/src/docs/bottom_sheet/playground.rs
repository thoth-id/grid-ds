use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window,
    prelude::*,
};
use grid_gpui::{BottomSheet, Button, ButtonVariant, InputState, Snap, close_dialog};

const TITLE: &str = "Order 1042";
const CONTENT: &str = "Drag the handle up to see more, or down to close.";

#[derive(Clone, Copy, PartialEq)]
enum Points {
    Half,
    Two,
    Auto,
}

impl Points {
    fn snaps(self) -> &'static [Snap] {
        match self {
            Self::Half => &[Snap::Percent(50.0)],
            Self::Two => &[Snap::Percent(40.0), Snap::Percent(85.0)],
            Self::Auto => &[Snap::Auto],
        }
    }
}

const POINTS: &[(&str, Points)] = &[
    ("50%", Points::Half),
    ("40% and 85%", Points::Two),
    ("auto", Points::Auto),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    padded: bool,
    show_close: bool,
    snap_points: Points,
}

const INITIAL: Values = Values {
    padded: true,
    show_close: true,
    snap_points: Points::Half,
};

struct Playground {
    content: Entity<InputState>,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a sheet with these values, without the ones that are the default.
fn code(values: &Values, title: &str, content: &str) -> String {
    let mut names = vec!["BottomSheet", "Button", "ButtonVariant"];
    let mut calls = String::new();

    if values.snap_points != Points::Half {
        let snaps: Vec<_> = values
            .snap_points
            .snaps()
            .iter()
            .map(|snap| format!("Snap::{snap:?}"))
            .collect();

        names.push("Snap");
        calls.push_str(&format!("\n    .snap_points([{}])", snaps.join(", ")));
    }

    if !values.padded {
        calls.push_str("\n    .padded(false)");
    }

    if !values.show_close {
        calls.push_str("\n    .show_close(false)");
    }

    names.push("close_dialog");

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::ParentElement;
{imports}

BottomSheet::new("sheet", {title:?}){calls}
    .trigger(Button::new("open", "Open sheet"))
    .child({content:?})
    .footer(
        Button::new("done", "Done")
            .variant(ButtonVariant::Primary)
            .on_click(|_, window, cx| close_dialog(window, cx)),
    )"#
    )
}

fn preview(values: Values, title: SharedString, content: SharedString) -> BottomSheet {
    BottomSheet::new("playground-sheet", title)
        .snap_points(values.snap_points.snaps().iter().copied())
        .padded(values.padded)
        .show_close(values.show_close)
        .trigger(Button::new("playground-open", "Open sheet"))
        .child(content)
        .footer(
            Button::new("playground-done", "Done")
                .variant(ButtonVariant::Primary)
                .on_click(|_, window, cx| close_dialog(window, cx)),
        )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title = self.title.read(cx).value();
        let content = self.content.read(cx).value();
        let props = vec![
            playground::select(
                "snap_points",
                POINTS,
                values.snap_points,
                |view: &mut Self, value| view.values.snap_points = value,
                cx,
            ),
            playground::switch(
                "padded",
                values.padded,
                false,
                |view: &mut Self, value| view.values.padded = value,
                cx,
            ),
            playground::switch(
                "show_close",
                values.show_close,
                false,
                |view: &mut Self, value| view.values.show_close = value,
                cx,
            ),
        ];
        let fields = vec![
            playground::text("title", &self.title, cx),
            playground::text("content", &self.content, cx),
        ];
        let is_changed = values != INITIAL || title != TITLE || content != CONTENT;
        let source = code(&values, &title, &content);

        playground::frame(
            "bottom-sheet-playground",
            preview(values, title, content),
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.title
                    .update(cx, |title, cx| title.set_value(TITLE, window, cx));
                view.content
                    .update(cx, |content, cx| content.set_value(CONTENT, window, cx));
            },
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, TITLE, CONTENT);

        assert!(!code.contains("Snap"));
        assert!(!code.contains("padded"));
        assert!(!code.contains("show_close"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            padded: false,
            show_close: false,
            snap_points: Points::Two,
        };

        let code = code(&values, TITLE, CONTENT);

        assert!(code.contains("ButtonVariant, Snap, close_dialog}"));
        assert!(code.contains(".snap_points([Snap::Percent(40.0), Snap::Percent(85.0)])"));
        assert!(code.contains(".padded(false)\n    .show_close(false)"));
    }
}
