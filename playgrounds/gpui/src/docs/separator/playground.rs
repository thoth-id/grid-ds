use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Orientation, Separator, tokens};

const ORIENTATIONS: &[(&str, Orientation)] = &[
    ("horizontal", Orientation::Horizontal),
    ("vertical", Orientation::Vertical),
];

struct Playground {
    orientation: Orientation,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        orientation: Orientation::Horizontal,
    })
    .into()
}

/// Returns the code of two words with a separator of this orientation between them.
fn code(orientation: Orientation) -> String {
    let (names, direction, call): (&[&str], _, _) = match orientation {
        Orientation::Horizontal => (&["Separator", "tokens"], "\n    .flex_col()", ""),
        Orientation::Vertical => (
            &["Orientation", "Separator", "tokens"],
            "\n    .h(px(28.0))",
            ".orientation(Orientation::Vertical)",
        ),
    };
    let gpui = match orientation {
        Orientation::Horizontal => "use gpui::{div, prelude::*};",
        Orientation::Vertical => "use gpui::{div, prelude::*, px};",
    };
    let imports = playground::use_grid(names);

    format!(
        "{gpui}\n{imports}\n\ndiv()\n    .flex(){direction}\n    .gap(tokens::SPACE_3)\n    \
         .child(\"Docs\")\n    .child(Separator::new(){call})\n    .child(\"Support\")"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let orientation = self.orientation;
        let is_vertical = orientation == Orientation::Vertical;
        let preview = div()
            .flex()
            .when(!is_vertical, |row| row.flex_col().w(px(240.0)))
            .when(is_vertical, |row| row.h(px(28.0)))
            .gap(tokens::SPACE_3)
            .child("Docs")
            .child(Separator::new().orientation(orientation))
            .child("Support");
        let props = vec![playground::select(
            "orientation",
            ORIENTATIONS,
            orientation,
            |view: &mut Self, value| view.orientation = value,
            cx,
        )];

        playground::frame(
            "separator-playground",
            preview,
            props,
            Vec::new(),
            is_vertical,
            |view: &mut Self, _, _| view.orientation = Orientation::Horizontal,
            code(orientation),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_default_orientation_is_left_out_of_the_code() {
        let code = code(Orientation::Horizontal);

        assert!(code.contains("use grid_gpui::{Separator, tokens};"));
        assert!(!code.contains("Orientation"));
    }

    #[test]
    fn a_vertical_separator_is_written_and_imported() {
        let code = code(Orientation::Vertical);

        assert!(code.contains("use grid_gpui::{Orientation, Separator, tokens};"));
        assert!(code.contains(".orientation(Orientation::Vertical)"));
    }
}
