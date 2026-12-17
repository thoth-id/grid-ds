use super::icon::Icon;
use crate::icon_name::IconName;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, FontWeight, IntoElement, ParentElement, RenderOnce, SharedString, Window,
    div, prelude::*, px,
};

/// What a list or page shows when there is nothing yet. Build it from `EmptyStateTitle`,
/// `EmptyStateDescription` and `EmptyStateActions`, in the order written.
#[derive(IntoElement)]
pub struct EmptyState {
    children: Vec<AnyElement>,
    icon: IconName,
}

impl EmptyState {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
            icon: IconName::Inbox,
        }
    }

    /// Default an inbox.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = icon;
        self
    }
}

impl ParentElement for EmptyState {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for EmptyState {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_2)
            .px(tokens::SPACE_6)
            .py(tokens::SPACE_12)
            .border_1()
            .border_color(colors.line)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_center()
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(px(40.0))
                    .mb(tokens::SPACE_2)
                    .border_1()
                    .border_color(colors.line_strong)
                    .text_color(colors.ink_muted)
                    .child(Icon::new(self.icon).size(px(20.0))),
            )
            .children(self.children)
    }
}

#[derive(IntoElement)]
pub struct EmptyStateTitle {
    text: SharedString,
}

impl EmptyStateTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for EmptyStateTitle {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(px(16.0))
            .line_height(px(24.0))
            .child(self.text)
    }
}

#[derive(IntoElement)]
pub struct EmptyStateDescription {
    text: SharedString,
}

impl EmptyStateDescription {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for EmptyStateDescription {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .max_w(px(336.0))
            .text_color(cx.theme().colors.ink_muted)
            .text_size(px(14.0))
            .line_height(px(20.0))
            .child(self.text)
    }
}

/// The buttons that get the user out of the empty state.
#[derive(IntoElement)]
pub struct EmptyStateActions {
    children: Vec<AnyElement>,
}

impl EmptyStateActions {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl ParentElement for EmptyStateActions {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for EmptyStateActions {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .flex()
            .gap(tokens::SPACE_2)
            .mt(tokens::SPACE_3)
            .children(self.children)
    }
}
