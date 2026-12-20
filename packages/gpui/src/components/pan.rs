//! The pan readout (`C`, `L30`) of `ChannelStrip` and `XyPad`.

use crate::core::audio::{Pan, pan};
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, SharedString};

/// The words of a pan readout: centre, left and right, in the language of the app.
#[derive(Clone)]
pub(super) struct PanNames {
    center: SharedString,
    left: SharedString,
    right: SharedString,
}

impl PanNames {
    pub(super) fn new(cx: &App) -> Self {
        Self {
            center: cx.text(Text::AudioCenter),
            left: cx.text(Text::AudioLeft),
            right: cx.text(Text::AudioRight),
        }
    }

    /// `C`, or the side and the amount, such as `L30`.
    pub(super) fn text(&self, value: f32) -> SharedString {
        match pan(value) {
            Pan::Center => self.center.clone(),
            Pan::Left(amount) => format!("{}{amount}", self.left).into(),
            Pan::Right(amount) => format!("{}{amount}", self.right).into(),
        }
    }
}
