use crate::playground;
use gpui::{
    AnyView, App, AppContext, Axis, Context, Entity, IntoElement, Render, Window, prelude::*,
};
use grid_gpui::{IconButton, IconName, InputState, Toolbar};

const LABEL: &str = "View";

const ORIENTATIONS: &[(&str, Axis)] = &[
    ("horizontal", Axis::Horizontal),
    ("vertical", Axis::Vertical),
];

struct Playground {
    label: Entity<InputState>,
    orientation: Axis,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        orientation: Axis::Horizontal,
    })
    .into()
}

/// Returns the code of a toolbar with these values, without the ones that are the default.
fn code(orientation: Axis, label: &str) -> String {
    let (gpui_use, call) = if orientation == Axis::Vertical {
        (
            "use gpui::{Axis, ParentElement};",
            "\n    .orientation(Axis::Vertical)",
        )
    } else {
        ("use gpui::ParentElement;", "")
    };
    let imports = playground::use_grid(&["IconButton", "IconName", "Toolbar"]);

    format!(
        r#"{gpui_use}
{imports}

Toolbar::new("view")
    .label({label:?}){call}
    .child(IconButton::new("list", "List view", IconName::List))
    .child(IconButton::new("table", "Table view", IconName::Table))
    .separator()
    .child(IconButton::new("settings", "Settings", IconName::Tune))"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let orientation = self.orientation;
        let label = self.label.read(cx).value();
        let toolbar = Toolbar::new("playground-toolbar")
            .label(label.clone())
            .orientation(orientation)
            .child(IconButton::new("playground-list", "List view", IconName::List))
            .child(IconButton::new("playground-table", "Table view", IconName::Table))
            .separator()
            .child(IconButton::new("playground-settings", "Settings", IconName::Tune));
        let props = vec![playground::segmented(
            "orientation",
            ORIENTATIONS,
            orientation,
            |view: &mut Self, value| view.orientation = value,
            cx,
        )];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = orientation != Axis::Horizontal || label != LABEL;

        playground::frame(
            "toolbar-playground",
            toolbar,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.orientation = Axis::Horizontal;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            code(orientation, &label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(Axis::Horizontal, LABEL);

        assert!(code.starts_with("use gpui::ParentElement;\n"));
        assert!(!code.contains("orientation"));
    }

    #[test]
    fn a_vertical_toolbar_imports_axis() {
        let code = code(Axis::Vertical, "Tools");

        assert!(code.starts_with("use gpui::{Axis, ParentElement};\n"));
        assert!(code.contains(".label(\"Tools\")\n    .orientation(Axis::Vertical)"));
    }
}
