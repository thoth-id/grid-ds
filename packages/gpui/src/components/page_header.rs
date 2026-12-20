use super::breadcrumb::Breadcrumb;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, FontWeight, IntoElement, ParentElement, RenderOnce, SharedString, Window, div,
    prelude::*, px,
};

/// The top of a page: its title and description, the actions that apply to the whole page,
/// and optionally the path above and tabs below.
/// Build it from `PageHeaderTitle` and `PageHeaderDescription`.
#[derive(IntoElement)]
pub struct PageHeader {
    actions: Option<AnyElement>,
    breadcrumb: Option<Breadcrumb>,
    children: Vec<AnyElement>,
    tabs: Option<AnyElement>,
}

impl PageHeader {
    pub fn new() -> Self {
        Self {
            actions: None,
            breadcrumb: None,
            children: Vec::new(),
            tabs: None,
        }
    }

    /// Sets the buttons at the end of the title row.
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }

    pub fn breadcrumb(mut self, breadcrumb: Breadcrumb) -> Self {
        self.breadcrumb = Some(breadcrumb);
        self
    }

    /// Tabs that sit on the bottom line of the header.
    pub fn tabs(mut self, tabs: impl IntoElement) -> Self {
        self.tabs = Some(tabs.into_any_element());
        self
    }
}

impl ParentElement for PageHeader {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for PageHeader {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let has_tabs = self.tabs.is_some();
        let line = cx.theme().colors.line;

        div()
            .relative()
            .flex()
            .flex_col()
            .pt(tokens::SPACE_6)
            .px(tokens::SPACE_6)
            .when(!has_tabs, |header| {
                header.pb(tokens::SPACE_4).border_b_1().border_color(line)
            })
            .when(has_tabs, |header| header.overflow_hidden())
            .text_color(cx.theme().colors.ink)
            .font_family(tokens::FONT_SANS)
            .children(self.breadcrumb.map(|breadcrumb| {
                div()
                    .mb(tokens::SPACE_2)
                    .child(breadcrumb.text_size(px(13.0)))
            }))
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_start()
                    .justify_between()
                    .gap(tokens::SPACE_4)
                    .child(div().min_w_0().children(self.children))
                    .children(self.actions.map(|actions| {
                        div()
                            .flex()
                            .flex_wrap()
                            .items_center()
                            .gap(tokens::SPACE_2)
                            .child(actions)
                    })),
            )
            .when(has_tabs, |header| {
                // The line is drawn under the tabs, so their indicator covers it as in CSS, where
                // a -1px margin lets the tabs overlap the border. The line of the tab list itself
                // falls outside and is clipped.
                header.child(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .bottom_0()
                        .h(px(1.0))
                        .bg(line),
                )
            })
            .children(self.tabs.map(|tabs| {
                div()
                    .relative()
                    .mt(tokens::SPACE_4)
                    .mb(px(-1.0))
                    .ml(-cx.theme().density.control_padding())
                    .child(tabs)
            }))
    }
}

/// The page title, an `h1`.
#[derive(IntoElement)]
pub struct PageHeaderTitle {
    text: SharedString,
}

impl PageHeaderTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for PageHeaderTitle {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .id("page-title")
            .role(gpui::Role::Heading)
            .aria_level(1)
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(px(28.0))
            .line_height(px(34.0))
            .child(self.text)
    }
}

/// One line under the title that says what the page is for.
#[derive(IntoElement)]
pub struct PageHeaderDescription {
    text: SharedString,
}

impl PageHeaderDescription {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for PageHeaderDescription {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .mt(tokens::SPACE_1)
            .text_color(cx.theme().colors.ink_muted)
            .text_size(cx.theme().density.text_size())
            .line_height(px(20.0))
            .child(self.text)
    }
}
