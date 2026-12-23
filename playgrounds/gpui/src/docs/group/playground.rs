use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, prelude::*};
use grid_gpui::{Button, Group, InputState, Orientation};

const LABEL: &str = "Period";

const ORIENTATIONS: &[(&str, Orientation)] = &[
    ("horizontal", Orientation::Horizontal),
    ("vertical", Orientation::Vertical),
];

struct Playground {
    label: Entity<InputState>,
    orientation: Orientation,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        orientation: Orientation::default(),
    })
    .into()
}

/// Returns the code of a group with these values, without the ones that are the default.
fn code(orientation: Orientation, label: &str) -> String {
    let mut names = vec!["Button", "Group"];
    let mut call = String::new();

    if orientation != Orientation::default() {
        names.push("Orientation");
        call = format!("\n    .orientation(Orientation::{orientation:?})");
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::ParentElement;
{imports}

Group::new("period")
    .label({label:?}){call}
    .child(Button::new("day", "Day"))
    .child(Button::new("week", "Week"))
    .child(Button::new("month", "Month"))"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let orientation = self.orientation;
        let label = self.label.read(cx).value();
        let group = Group::new("playground-group")
            .label(label.clone())
            .orientation(orientation)
            .child(Button::new("playground-day", "Day"))
            .child(Button::new("playground-week", "Week"))
            .child(Button::new("playground-month", "Month"));
        let props = vec![playground::segmented(
            "orientation",
            ORIENTATIONS,
            orientation,
            |view: &mut Self, value| view.orientation = value,
            cx,
        )];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = orientation != Orientation::default() || label != LABEL;

        playground::frame(
            "group-playground",
            group,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.orientation = Orientation::default();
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
        let code = code(Orientation::Horizontal, LABEL);

        assert!(code.contains("use grid_gpui::{Button, Group};"));
        assert!(!code.contains("orientation"));
    }

    #[test]
    fn a_vertical_group_imports_orientation() {
        let code = code(Orientation::Vertical, "Stack");

        assert!(code.contains("use grid_gpui::{Button, Group, Orientation};"));
        assert!(code.contains(".label(\"Stack\")\n    .orientation(Orientation::Vertical)"));
    }
}
