use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{ActionTone, ButtonVariant, DownloadButton, DownloadOutcome, InputState, Size};
use std::time::Duration;

const LABEL: &str = "Export invoices";
const SIZE_LABEL: &str = "CSV, 1 KB";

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

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    fails: bool,
    size: Size,
    tone: ActionTone,
    variant: ButtonVariant,
}

const INITIAL: Values = Values {
    disabled: false,
    fails: false,
    size: Size::Md,
    tone: ActionTone::Neutral,
    variant: ButtonVariant::Secondary,
};

struct Playground {
    error_text: Entity<InputState>,
    label: Entity<InputState>,
    size_label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        error_text: playground::text_state("", window, cx),
        label: playground::text_state(LABEL, window, cx),
        size_label: playground::text_state(SIZE_LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a button with these values, without the ones that are the default.
fn code(values: &Values, label: &str, size_label: &str, error_text: &str) -> String {
    let mut names = Vec::new();
    let mut calls = format!("\n    .label({label:?})\n    .filename(\"invoices.csv\")");

    if values.tone != ActionTone::default() {
        names.push("ActionTone");
    }

    if values.variant != ButtonVariant::default() {
        names.push("ButtonVariant");
        calls.push_str(&format!("\n    .variant(ButtonVariant::{:?})", values.variant));
    }

    names.push("DownloadButton");

    if values.tone != ActionTone::default() {
        calls.push_str(&format!("\n    .tone(ActionTone::{:?})", values.tone));
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if !size_label.is_empty() {
        calls.push_str(&format!("\n    .size_label({size_label:?})"));
    }

    if !error_text.is_empty() {
        calls.push_str(&format!("\n    .error_text({error_text:?})"));
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nDownloadButton::new(\"download\"){calls}\n    .on_download(get_invoices)"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let size_label: SharedString = self.size_label.read(cx).value();
        let error_text: SharedString = self.error_text.read(cx).value();
        let fails = values.fails;
        let mut button = DownloadButton::new("playground-download")
            .label(label.clone())
            .variant(values.variant)
            .tone(values.tone)
            .size(values.size)
            .disabled(values.disabled)
            // Saves nothing: the button shows what a real download would.
            .on_download(move |window, cx| {
                window.spawn(cx, async move |cx| {
                    cx.background_executor()
                        .timer(Duration::from_millis(800))
                        .await;

                    if fails {
                        DownloadOutcome::Failed
                    } else {
                        DownloadOutcome::Saved
                    }
                })
            });

        if !size_label.is_empty() {
            button = button.size_label(size_label.clone());
        }

        if !error_text.is_empty() {
            button = button.error_text(error_text.clone());
        }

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
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::switch(
                "fails",
                values.fails,
                false,
                |view: &mut Self, value| view.values.fails = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("size_label", &self.size_label, cx),
            playground::text("error_text", &self.error_text, cx),
        ];
        let is_changed = values != INITIAL
            || label != LABEL
            || size_label != SIZE_LABEL
            || !error_text.is_empty();
        let source = code(&values, &label, &size_label, &error_text);

        playground::frame(
            "download-button-playground",
            button,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
                view.size_label
                    .update(cx, |label, cx| label.set_value(SIZE_LABEL, window, cx));
                view.error_text
                    .update(cx, |text, cx| text.set_value("", window, cx));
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
        let code = code(&INITIAL, "Get", "", "");

        assert_eq!(
            code,
            "use grid_gpui::DownloadButton;\n\nDownloadButton::new(\"download\")\n    .label(\"Get\")\n    .filename(\"invoices.csv\")\n    .on_download(get_invoices)"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            disabled: true,
            size: Size::Lg,
            tone: ActionTone::Danger,
            variant: ButtonVariant::Primary,
            ..INITIAL
        };

        let code = code(&values, LABEL, SIZE_LABEL, "Offline");

        assert!(code.starts_with("use grid_gpui::{ActionTone, ButtonVariant, DownloadButton, Size};"));
        assert!(code.contains(".size_label(\"CSV, 1 KB\")\n    .error_text(\"Offline\")"));
        assert!(code.contains(".disabled(true)"));
    }
}
