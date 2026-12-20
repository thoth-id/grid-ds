use crate::StyledExt;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, FocusHandle, InteractiveElement, IntoElement, MouseButton, ParentElement,
    RenderOnce, SharedString, Window, div, prelude::*, px,
};

/// The texts around a control: a label above, and a hint or an error below. Put the control
/// inside it. The form controls build one for themselves, so use this for your own controls.
#[derive(IntoElement)]
pub struct Field {
    children: Vec<AnyElement>,
    error: Option<SharedString>,
    hint: Option<SharedString>,
    label: Option<SharedString>,
    target: Option<FocusHandle>,
}

impl Field {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
            error: None,
            hint: None,
            label: None,
            target: None,
        }
    }

    /// Replaces the hint, in the danger colour.
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = Some(error.into());
        self
    }

    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The control that takes focus when the label is clicked.
    pub fn target(mut self, focus: &FocusHandle) -> Self {
        self.target = Some(focus.clone());
        self
    }
}

impl Default for Field {
    fn default() -> Self {
        Self::new()
    }
}

impl ParentElement for Field {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Field {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;
        let invalid = self.error.is_some();
        let description = self.error.or(self.hint);
        let description_color = if invalid {
            colors.danger
        } else {
            colors.ink_muted
        };

        div()
            .flex()
            .flex_col()
            .gap(px(6.0))
            .min_w_0()
            .when_some(self.label, |field, label| {
                field.child(
                    div()
                        .text_style(tokens::TEXT_LABEL)
                        .text_color(colors.ink)
                        .when_some(self.target, |label, focus| {
                            label.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                                focus.focus(window, cx);
                            })
                        })
                        .child(label),
                )
            })
            .children(self.children)
            .when_some(description, |field, description| {
                field.child(
                    div()
                        .text_style(tokens::TEXT_CAPTION)
                        .text_color(description_color)
                        .child(description),
                )
            })
    }
}
