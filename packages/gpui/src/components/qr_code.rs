use crate::core::qr::{self, QrMatrix};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Bounds, ElementId, IntoElement, Pixels, RenderOnce, Role, SharedString, TextAlign, Window,
    canvas, div, fill, point, prelude::*, px, rgb, size, white,
};
use std::rc::Rc;

/// The quiet zone around the modules, in modules.
const QUIET_ZONE: usize = 4;

/// A QR code of a text, in byte mode with error correction level M. It holds up to 412 bytes
/// (version 15); an empty or longer value draws a danger box instead.
///
/// The modules are always dark on white, as scanners expect, so in the dark theme the code is a
/// white tile.
#[derive(IntoElement)]
pub struct QrCode {
    id: ElementId,
    label: Option<SharedString>,
    side: Pixels,
    value: SharedString,
}

impl QrCode {
    pub fn new(id: impl Into<ElementId>, value: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: None,
            side: px(192.0),
            value: value.into(),
        }
    }

    /// Sets what screen readers say. Defaults to the built-in "QR code".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Width and height in px, quiet zone included. Defaults to 192.
    pub fn size(mut self, side: impl Into<Pixels>) -> Self {
        self.side = side.into();
        self
    }
}

/// The code of the last value, so a redraw does not encode again.
#[derive(Default)]
struct Encoded {
    value: SharedString,
    is_encoded: bool,
    matrix: Option<Rc<QrMatrix>>,
}

/// The matrix of `value`, or nothing when it is empty or too long.
fn encode(value: &str) -> Option<QrMatrix> {
    if value.is_empty() {
        return None;
    }

    qr::matrix(value).ok()
}

impl RenderOnce for QrCode {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let cache =
            window.use_keyed_state((self.id.clone(), "matrix"), cx, |_, _| Encoded::default());
        let stale = {
            let cached = cache.read(cx);

            !cached.is_encoded || cached.value != self.value
        };

        if stale {
            let matrix = encode(&self.value).map(Rc::new);

            cache.update(cx, |cached, _| {
                cached.value = self.value.clone();
                cached.is_encoded = true;
                cached.matrix = matrix;
            });
        }

        let Some(matrix) = cache.read(cx).matrix.clone() else {
            let colors = &cx.theme().colors;

            return div()
                .id(self.id)
                .role(Role::Alert)
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .size(self.side)
                .p(tokens::SPACE_4)
                .border_1()
                .border_color(colors.line)
                .bg(colors.danger_bg)
                .text_color(colors.danger)
                .font_family(tokens::FONT_SANS)
                .text_size(cx.theme().density.text_size())
                .text_align(TextAlign::Center)
                .child(cx.text(Text::PixQrError))
                .into_any_element();
        };
        let label = self.label.unwrap_or_else(|| cx.text(Text::PixQrLabel));

        div()
            .id(self.id)
            .role(Role::Image)
            .aria_label(label)
            .flex_none()
            .size(self.side)
            .bg(white())
            .child(
                canvas(
                    |_, _, _| (),
                    move |bounds, _, window, _| paint(&matrix, bounds, window),
                )
                .size_full(),
            )
            .into_any_element()
    }
}

/// Every module edge goes to a device pixel, as `shape-rendering: crispEdges` does, so modules
/// differ by at most one device pixel and no seams show between them.
fn paint(matrix: &QrMatrix, bounds: Bounds<Pixels>, window: &mut Window) {
    let scale = window.scale_factor();
    let snap = |value: f32| (value * scale).round() / scale;
    let modules = (matrix.size() + 2 * QUIET_ZONE) as f32;
    let unit = f32::from(bounds.size.width) / modules;
    let (left, top) = (f32::from(bounds.origin.x), f32::from(bounds.origin.y));
    let edge = |origin: f32, index: usize| snap(origin + index as f32 * unit);
    let rectangle = |x: usize, y: usize, width: usize| {
        let (x0, y0) = (edge(left, x), edge(top, y));
        let (x1, y1) = (edge(left, x + width), edge(top, y + 1));

        Bounds::new(point(px(x0), px(y0)), size(px(x1 - x0), px(y1 - y0)))
    };

    for (x, y, length) in matrix.runs() {
        window.paint_quad(fill(
            rectangle(x + QUIET_ZONE, y + QUIET_ZONE, length),
            rgb(0x111111),
        ));
    }
}

#[cfg(test)]
mod tests {
    use super::encode;

    #[test]
    fn an_empty_or_too_long_value_cannot_be_drawn() {
        assert!(encode("").is_none());
        assert!(encode(&"a".repeat(413)).is_none());
        assert_eq!(encode("hello").map(|matrix| matrix.size()), Some(21));
    }
}
