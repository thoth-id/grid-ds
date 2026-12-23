use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{ActionTone, ButtonVariant, IconButton, IconName, Size};

const VARIANTS: &[(&str, ButtonVariant)] = &[
    ("primary", ButtonVariant::Primary),
    ("secondary", ButtonVariant::Secondary),
    ("ghost", ButtonVariant::Ghost),
];
const TONES: &[(&str, ActionTone)] = &[
    ("neutral", ActionTone::Neutral),
    ("danger", ActionTone::Danger),
];
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const ICONS: &[(&str, IconName)] = &[
    ("add", IconName::Add),
    ("delete", IconName::Delete),
    ("edit", IconName::Edit),
    ("more_vert", IconName::MoreVert),
    ("settings", IconName::Settings),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    icon: IconName,
    size: Size,
    tone: ActionTone,
    variant: ButtonVariant,
}

const INITIAL: Values = Values {
    disabled: false,
    icon: IconName::Add,
    size: Size::Md,
    tone: ActionTone::Neutral,
    variant: ButtonVariant::Secondary,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

fn label(icon: IconName) -> &'static str {
    match icon {
        IconName::Delete => "Delete",
        IconName::Edit => "Edit",
        IconName::MoreVert => "More actions",
        IconName::Settings => "Settings",
        _ => "Add",
    }
}

/// Returns the code of a button with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.tone != ActionTone::default() {
        names.push("ActionTone");
    }

    if values.variant != ButtonVariant::default() {
        names.push("ButtonVariant");
        calls.push_str(&format!(
            "\n    .variant(ButtonVariant::{:?})",
            values.variant
        ));
    }

    names.extend(["IconButton", "IconName"]);

    if values.tone != ActionTone::default() {
        calls.push_str(&format!("\n    .tone(ActionTone::{:?})", values.tone));
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nIconButton::new(\"action\", {:?}, IconName::{:?}){calls}",
        label(values.icon),
        values.icon
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let button = IconButton::new("playground-icon-button", label(values.icon), values.icon)
            .variant(values.variant)
            .tone(values.tone)
            .size(values.size)
            .disabled(values.disabled);
        let props = vec![
            playground::select(
                "variant",
                VARIANTS,
                values.variant,
                |view: &mut Self, value| view.values.variant = value,
                cx,
            ),
            playground::segmented(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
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
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];

        playground::frame(
            "icon-button-playground",
            button,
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
            "use grid_gpui::{IconButton, IconName};\n\n\
             IconButton::new(\"action\", \"Add\", IconName::Add)"
        );
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let values = Values {
            disabled: true,
            icon: IconName::Delete,
            size: Size::Lg,
            tone: ActionTone::Danger,
            variant: ButtonVariant::Ghost,
        };

        let code = code(&values);

        assert!(code.starts_with(
            "use grid_gpui::{ActionTone, ButtonVariant, IconButton, IconName, Size};"
        ));
        assert!(code.contains("IconButton::new(\"action\", \"Delete\", IconName::Delete)"));
        assert!(code.contains(".disabled(true)"));
    }
}
