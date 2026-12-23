use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, prelude::*, px,
};
use grid_gpui::{InputState, QrCode};

const SIZES: &[(&str, u16)] = &[("160", 160), ("192", 192), ("240", 240)];

const SIZE: u16 = 192;

const VALUE: &str = "https://example.com";

struct Playground {
    label: Entity<InputState>,
    size: u16,
    value: Entity<InputState>,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state("", window, cx),
        size: SIZE,
        value: playground::text_state(VALUE, window, cx),
    })
    .into()
}

/// Returns the code of a QR code with these values, without the ones that are the default.
fn code(value: &str, size: u16, label: &str) -> String {
    let mut calls = String::new();

    if !label.is_empty() {
        calls.push_str(&format!("\n    .label({label:?})"));
    }

    if size != SIZE {
        calls.push_str(&format!("\n    .size(px({size}.0))"));
    }

    let imports = playground::use_grid(&["QrCode"]);

    let px = if size == SIZE {
        ""
    } else {
        "use gpui::px;\n"
    };

    format!("{px}{imports}\n\nQrCode::new(\"code\", {value:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let label = self.label.read(cx).value();
        let size = self.size;
        let value = self.value.read(cx).value();
        let qr = QrCode::new("playground-qr", value.clone())
            .size(px(f32::from(size)))
            .when(!label.is_empty(), |qr| qr.label(label.clone()));
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                size,
                |view: &mut Self, value| view.size = value,
                cx,
            ),
            playground::text("label", &self.label, cx),
        ];
        let content = vec![playground::text("value", &self.value, cx)];
        let is_changed = size != SIZE || value.as_ref() != VALUE || !label.is_empty();
        let source = code(&value, size, &label);

        playground::frame(
            "qr-code-playground",
            qr,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.size = SIZE;
                view.label
                    .update(cx, |label, cx| label.set_value("", window, cx));
                view.value
                    .update(cx, |value, cx| value.set_value(VALUE, window, cx));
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
        let code = code(VALUE, SIZE, "");

        assert_eq!(
            code,
            "use grid_gpui::QrCode;\n\nQrCode::new(\"code\", \"https://example.com\")"
        );
    }

    #[test]
    fn changed_values_are_written() {
        let code = code("say \"hi\"", 240, "Greeting");

        assert!(code.starts_with("use gpui::px;\nuse grid_gpui::QrCode;"));
        assert!(code.contains("QrCode::new(\"code\", \"say \\\"hi\\\"\")"));
        assert!(code.contains(".label(\"Greeting\")"));
        assert!(code.contains(".size(px(240.0))"));
    }
}
