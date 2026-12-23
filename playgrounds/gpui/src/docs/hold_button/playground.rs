use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{ActionTone, HoldButton, HoldButtonVariant, IconName, InputState, Size};

const LABEL: &str = "Talk";

const VARIANTS: &[(&str, HoldButtonVariant)] = &[
    ("secondary", HoldButtonVariant::Secondary),
    ("ghost", HoldButtonVariant::Ghost),
];
const TONES: &[(&str, ActionTone)] = &[
    ("neutral", ActionTone::Neutral),
    ("danger", ActionTone::Danger),
];
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const ICONS: &[(&str, Option<IconName>)] = &[
    ("not set", None),
    ("mic", Some(IconName::Mic)),
    ("fiber_manual_record", Some(IconName::FiberManualRecord)),
];
const PRESSED_ICONS: &[(&str, Option<IconName>)] =
    &[("not set", None), ("graphic_eq", Some(IconName::GraphicEq))];
const THRESHOLDS: &[(&str, u16)] = &[("300", 300), ("600", 600), ("1000", 1000)];
const DELAYS: &[(&str, u16)] = &[("0", 0), ("400", 400), ("1000", 1000)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    hold_threshold: u16,
    icon: Option<IconName>,
    pressed_icon: Option<IconName>,
    release_delay: u16,
    size: Size,
    tone: ActionTone,
    variant: HoldButtonVariant,
}

const INITIAL: Values = Values {
    disabled: false,
    hold_threshold: 300,
    icon: Some(IconName::Mic),
    pressed_icon: Some(IconName::GraphicEq),
    release_delay: 0,
    size: Size::Md,
    tone: ActionTone::Neutral,
    variant: HoldButtonVariant::Secondary,
};

struct Playground {
    label: Entity<InputState>,
    pressed: bool,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        pressed: false,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a button with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.tone != ActionTone::default() {
        names.push("ActionTone");
    }

    names.push("HoldButton");

    if values.variant != HoldButtonVariant::default() {
        names.push("HoldButtonVariant");
        calls.push_str(&format!(
            "\n    .variant(HoldButtonVariant::{:?})",
            values.variant
        ));
    }

    if values.icon.is_some() || values.pressed_icon.is_some() {
        names.push("IconName");
    }

    if values.tone != ActionTone::default() {
        calls.push_str(&format!("\n    .tone(ActionTone::{:?})", values.tone));
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if let Some(icon) = values.icon {
        calls.push_str(&format!("\n    .icon(IconName::{icon:?})"));
    }

    if let Some(icon) = values.pressed_icon {
        calls.push_str(&format!("\n    .pressed_icon(IconName::{icon:?})"));
    }

    if values.hold_threshold != INITIAL.hold_threshold {
        calls.push_str(&format!(
            "\n    .hold_threshold({}.0)",
            values.hold_threshold
        ));
    }

    if values.release_delay != INITIAL.release_delay {
        calls.push_str(&format!("\n    .release_delay({}.0)", values.release_delay));
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nHoldButton::new(\"talk\", {label:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let mut button = HoldButton::new("playground-hold", label.clone())
            .variant(values.variant)
            .tone(values.tone)
            .size(values.size)
            .hold_threshold(values.hold_threshold.into())
            .release_delay(values.release_delay.into())
            .disabled(values.disabled)
            .pressed(self.pressed)
            .on_pressed_change(move |pressed, _, _, cx| {
                view.update(cx, |view, cx| {
                    view.pressed = pressed;
                    cx.notify();
                })
            });

        if let Some(icon) = values.icon {
            button = button.icon(icon);
        }

        if let Some(icon) = values.pressed_icon {
            button = button.pressed_icon(icon);
        }

        let props = vec![
            playground::segmented(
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
            playground::select(
                "pressed_icon",
                PRESSED_ICONS,
                values.pressed_icon,
                |view: &mut Self, value| view.values.pressed_icon = value,
                cx,
            ),
            playground::segmented(
                "hold_threshold",
                THRESHOLDS,
                values.hold_threshold,
                |view: &mut Self, value| view.values.hold_threshold = value,
                cx,
            ),
            playground::segmented(
                "release_delay",
                DELAYS,
                values.release_delay,
                |view: &mut Self, value| view.values.release_delay = value,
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
            "hold-button-playground",
            button,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.pressed = false;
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
            pressed_icon: None,
            ..INITIAL
        };

        let code = code(&values, "Hold");

        assert_eq!(code, "use grid_gpui::HoldButton;\n\nHoldButton::new(\"talk\", \"Hold\")");
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            hold_threshold: 600,
            release_delay: 400,
            size: Size::Sm,
            tone: ActionTone::Danger,
            variant: HoldButtonVariant::Ghost,
            ..INITIAL
        };

        let code = code(&values, LABEL);

        assert!(code.starts_with(
            "use grid_gpui::{ActionTone, HoldButton, HoldButtonVariant, IconName, Size};"
        ));
        assert!(code.contains(".hold_threshold(600.0)\n    .release_delay(400.0)"));
    }
}
