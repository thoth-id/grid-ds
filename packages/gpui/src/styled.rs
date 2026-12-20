//! [`StyledExt`], which applies a style of the Grid type scale to any styled element.

use crate::tokens::TextToken;
use gpui::Styled;

pub trait StyledExt: Styled + Sized {
    /// Sets the family, size, line height and weight of a style of the type scale, such as
    /// `tokens::TEXT_H1`.
    fn text_style(self, token: TextToken) -> Self {
        self.font_family(token.family)
            .text_size(token.size)
            .line_height(token.line_height)
            .font_weight(token.weight)
    }
}

impl<E: Styled> StyledExt for E {}
