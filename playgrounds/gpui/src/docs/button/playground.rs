use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{ActionTone, Button, ButtonVariant, IconName, InputState, Size};

const LABEL: &str = "Export CSV";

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
const ICONS: &[(&str, Option<IconName>)] = &[
    ("not set", None),
    ("add", Some(IconName::Add)),
    ("check", Some(IconName::Check)),
    ("delete", Some(IconName::Delete)),
    ("download", Some(IconName::Download)),
    ("edit", Some(IconName::Edit)),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    block: bool,
    disabled: bool,
    icon: Option<IconName>,
    loading: bool,
    size: Size,
    tone: ActionTone,
    variant: ButtonVariant,
}

const INITIAL: Values = Values {
    block: false,
    disabled: false,
    icon: Some(IconName::Download),
    loading: false,
    size: Size::Md,
    tone: ActionTone::Neutral,
    variant: ButtonVariant::Primary,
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

/// Returns the code of a button with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if values.tone != ActionTone::default() {
        names.push("ActionTone");
    }

    names.push("Button");

    if values.variant != ButtonVariant::default() {
        names.push("ButtonVariant");
        call(format!(".variant(ButtonVariant::{:?})", values.variant));
    }

    if values.tone != ActionTone::default() {
        call(format!(".tone(ActionTone::{:?})", values.tone));
    }

    if values.icon.is_some() {
        names.push("IconName");
    }

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if let Some(icon) = values.icon {
        call(format!(".icon(IconName::{icon:?})"));
    }

    if values.loading {
        call(".loading(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    if values.block {
        call(".block(true)".to_string());
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nButton::new(\"action\", {label:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let button = Button::new("playground-button", label.clone())
            .variant(values.variant)
            .tone(values.tone)
            .size(values.size)
            .loading(values.loading)
            .disabled(values.disabled)
            .block(values.block);
        let button = match values.icon {
            Some(icon) => button.icon(icon),
            None => button,
        };
        let preview = div()
            .flex()
            .flex_col()
            .when(values.block, |preview| preview.w_full())
            .child(button);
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
                "loading",
                values.loading,
                false,
                |view: &mut Self, value| view.values.loading = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::switch(
                "block",
                values.block,
                false,
                |view: &mut Self, value| view.values.block = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "button-playground",
            preview,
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

    const DEFAULTS: Values = Values {
        block: false,
        disabled: false,
        icon: None,
        loading: false,
        size: Size::Md,
        tone: ActionTone::Neutral,
        variant: ButtonVariant::Secondary,
    };

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&DEFAULTS, "Save");

        assert_eq!(code, "use grid_gpui::Button;\n\nButton::new(\"action\", \"Save\")");
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let values = Values {
            icon: Some(IconName::Add),
            size: Size::Lg,
            tone: ActionTone::Danger,
            variant: ButtonVariant::Ghost,
            ..DEFAULTS
        };

        let code = code(&values, "Add \"one\"");

        assert!(code.starts_with(
            "use grid_gpui::{ActionTone, Button, ButtonVariant, IconName, Size};"
        ));
        assert!(code.contains("Button::new(\"action\", \"Add \\\"one\\\"\")"));
        assert!(code.contains(".icon(IconName::Add)"));
    }
}
