use crate::density::Density;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, IntoElement, RenderOnce, SharedString, Window, div, prelude::*, px, relative,
};

/// Label and value pairs of one record, one per row.
#[derive(IntoElement)]
pub struct DataList {
    items: Vec<(SharedString, AnyElement)>,
}

impl DataList {
    pub fn new() -> Self {
        Self { items: Vec::new() }
    }

    /// `value` can be text, a badge or any element.
    pub fn item(mut self, label: impl Into<SharedString>, value: impl IntoElement) -> Self {
        self.items.push((label.into(), value.into_any_element()));
        self
    }
}

impl RenderOnce for DataList {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let padding = match theme.density {
            Density::Comfortable => tokens::SPACE_3,
            Density::Compact | Density::Default => tokens::SPACE_2,
        };

        div()
            .flex()
            .flex_col()
            .border_t_1()
            .border_color(theme.colors.line)
            .text_color(theme.colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(theme.density.text_size())
            .line_height(theme.density.line_height())
            .children(self.items.into_iter().map(|(label, value)| {
                div()
                    .flex()
                    .gap(tokens::SPACE_4)
                    .py(padding)
                    .border_b_1()
                    .border_color(theme.colors.line)
                    .child(
                        div()
                            .flex_none()
                            .w(relative(0.3))
                            .min_w(px(120.0))
                            .text_color(theme.colors.ink_muted)
                            .child(label),
                    )
                    .child(div().flex().items_start().flex_1().min_w_0().child(value))
            }))
    }
}
