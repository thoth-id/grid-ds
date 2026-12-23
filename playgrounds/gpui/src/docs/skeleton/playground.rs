use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Length, Render, Window, div, prelude::*, px,
    relative,
};
use grid_gpui::Skeleton;

#[derive(Clone, Copy, PartialEq)]
enum Width {
    Fixed(u16),
    Full,
    Share,
}

const WIDTHS: &[(&str, Width)] = &[
    ("full", Width::Full),
    ("80%", Width::Share),
    ("160", Width::Fixed(160)),
    ("32", Width::Fixed(32)),
];
const HEIGHTS: &[(&str, u16)] = &[("16", 16), ("20", 20), ("32", 32), ("96", 96)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    height: u16,
    width: Width,
}

const INITIAL: Values = Values {
    height: 16,
    width: Width::Full,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a block with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut imports = String::new();
    let mut calls = String::new();

    if values.height != INITIAL.height {
        calls.push_str(&format!("\n    .height(px({}.0))", values.height));
    }

    match values.width {
        Width::Fixed(width) => calls.push_str(&format!("\n    .width(px({width}.0))")),
        Width::Share => calls.push_str("\n    .width(relative(0.8))"),
        Width::Full => {}
    }

    if calls.contains("px(") && calls.contains("relative(") {
        imports.push_str("use gpui::{px, relative};\n");
    } else if calls.contains("px(") {
        imports.push_str("use gpui::px;\n");
    } else if calls.contains("relative(") {
        imports.push_str("use gpui::relative;\n");
    }

    imports.push_str(&playground::use_grid(&["Skeleton"]));

    format!("{imports}\n\nSkeleton::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let width: Length = match values.width {
            Width::Fixed(width) => px(f32::from(width)).into(),
            Width::Full => relative(1.0).into(),
            Width::Share => relative(0.8).into(),
        };
        let block = Skeleton::new()
            .height(px(f32::from(values.height)))
            .width(width);
        let props = vec![
            playground::select(
                "width",
                WIDTHS,
                values.width,
                |view: &mut Self, value| view.values.width = value,
                cx,
            ),
            playground::segmented(
                "height",
                HEIGHTS,
                values.height,
                |view: &mut Self, value| view.values.height = value,
                cx,
            ),
        ];

        playground::frame(
            "skeleton-playground",
            div().w_full().max_w(px(360.0)).child(block),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        assert_eq!(
            code(&INITIAL),
            "use grid_gpui::Skeleton;\n\nSkeleton::new()"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            height: 32,
            width: Width::Share,
        });

        assert!(code.starts_with("use gpui::{px, relative};\nuse grid_gpui::Skeleton;"));
        assert!(code.contains(".height(px(32.0))"));
        assert!(code.contains(".width(relative(0.8))"));
    }
}
