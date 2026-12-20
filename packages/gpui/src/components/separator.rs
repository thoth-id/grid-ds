use super::orientation::Orientation;
use crate::theme::ActiveTheme;
use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};

/// A 1px line between groups of content.
#[derive(IntoElement)]
pub struct Separator {
    orientation: Orientation,
}

impl Separator {
    pub fn new() -> Self {
        Self {
            orientation: Orientation::default(),
        }
    }

    /// Sets the orientation. A vertical separator stretches to the height of its row.
    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }
}

impl RenderOnce for Separator {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let line = div().flex_none().bg(cx.theme().colors.line);

        match self.orientation {
            Orientation::Horizontal => line.w_full().h(px(1.0)),
            Orientation::Vertical => {
                let em = window.text_style().font_size.to_pixels(window.rem_size());

                line.w(px(1.0)).self_stretch().min_h(em)
            }
        }
    }
}
