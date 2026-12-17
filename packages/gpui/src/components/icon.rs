use crate::icon_name::IconName;
use gpui::{App, FontWeight, IntoElement, Pixels, RenderOnce, Window, div, prelude::*, px};

/// A Material Symbols Sharp glyph in the text colour of its parent.
/// Put a label on the control around it.
#[derive(IntoElement)]
pub struct Icon {
    name: IconName,
    size: Pixels,
}

impl Icon {
    /// The family name inside the static font file, which differs from the one the CSS uses.
    pub const FONT: &str = "Material Symbols Sharp Filled 20pt";

    pub fn new(name: IconName) -> Self {
        Self {
            name,
            size: px(16.0),
        }
    }

    /// Default 16px, for icons inside controls. Use 20px in navigation.
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Icon {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .flex_none()
            .size(self.size)
            .overflow_hidden()
            .font_family(Self::FONT)
            .font_weight(FontWeight::NORMAL)
            .text_size(self.size)
            .line_height(self.size)
            .child(self.name.ligature())
    }
}
