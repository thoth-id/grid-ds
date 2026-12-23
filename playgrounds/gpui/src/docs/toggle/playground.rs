use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{IconName, InputState, Size, Toggle};

const LABEL: &str = "Camera";

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const ICONS: &[(&str, Option<IconName>)] = &[
    ("not set", None),
    ("videocam", Some(IconName::Videocam)),
    ("mic", Some(IconName::Mic)),
    ("favorite", Some(IconName::Favorite)),
    ("lock", Some(IconName::Lock)),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    icon: Option<IconName>,
    icon_only: bool,
    pressed: bool,
    size: Size,
}

impl Values {
    /// Without an icon there is nothing left to show, so the label stays.
    fn is_icon_only(&self) -> bool {
        self.icon_only && self.icon.is_some()
    }
}

const INITIAL: Values = Values {
    disabled: false,
    icon: Some(IconName::Videocam),
    icon_only: false,
    pressed: true,
    size: Size::Md,
};

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a toggle with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if let Some(icon) = values.icon {
        names.push("IconName");
        calls.push_str(&format!("\n    .icon(IconName::{icon:?})"));
    }

    if values.is_icon_only() {
        calls.push_str("\n    .icon_only(true)");
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if values.pressed {
        calls.push_str("\n    .pressed(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    names.push("Toggle");

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nToggle::new(\"toggle\", {label:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let toggle = Toggle::new("playground-toggle", label.clone())
            .icon_only(values.is_icon_only())
            .size(values.size)
            .pressed(values.pressed)
            .disabled(values.disabled)
            .on_pressed_change(move |pressed, _, cx| {
                view.update(cx, |view, cx| {
                    view.values.pressed = pressed;
                    cx.notify();
                })
            });
        let toggle = match values.icon {
            Some(icon) => toggle.icon(icon),
            None => toggle,
        };
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::select(
                "icon",
                ICONS,
                values.icon,
                |view: &mut Self, value| view.values.icon = value,
                cx,
            ),
            playground::switch(
                "icon_only",
                values.icon_only,
                values.icon.is_none(),
                |view: &mut Self, value| view.values.icon_only = value,
                cx,
            ),
            playground::switch(
                "pressed",
                values.pressed,
                false,
                |view: &mut Self, value| view.values.pressed = value,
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
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "toggle-playground",
            toggle,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            code(&values, &label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let values = Values {
            icon: None,
            icon_only: true,
            pressed: false,
            ..INITIAL
        };

        let code = code(&values, "Grid");

        assert_eq!(code, "use grid_gpui::Toggle;\n\nToggle::new(\"toggle\", \"Grid\")");
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            icon_only: true,
            size: Size::Lg,
            ..INITIAL
        };

        let code = code(&values, LABEL);

        assert!(code.starts_with("use grid_gpui::{IconName, Size, Toggle};"));
        assert!(code.contains(".icon_only(true)\n    .size(Size::Lg)\n    .pressed(true)"));
    }
}
