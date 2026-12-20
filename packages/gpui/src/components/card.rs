use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Div, FontWeight, IntoElement, ParentElement, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};

/// Returns the box of a card, also used by `Stat`.
pub(crate) fn card_frame(cx: &App) -> Div {
    let theme = cx.theme();

    div()
        .flex()
        .flex_col()
        .flex_grow(1.0)
        .min_w_0()
        .border_1()
        .border_color(theme.colors.line)
        .bg(theme.colors.bg)
        .text_color(theme.colors.ink)
        .font_family(tokens::FONT_SANS)
        .text_size(theme.density.text_size())
        .line_height(theme.density.line_height())
}

/// A container for a summary or a form. Build it from `CardHeader`, `CardContent` and `CardFooter`,
/// in the order written.
#[derive(IntoElement)]
pub struct Card {
    children: Vec<AnyElement>,
}

impl Card {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl ParentElement for Card {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Card {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        card_frame(cx).children(self.children)
    }
}

/// The top row of a card: a `CardTitle` and a `CardDescription` on the left, `actions` on the
/// right.
#[derive(IntoElement)]
pub struct CardHeader {
    actions: Option<AnyElement>,
    children: Vec<AnyElement>,
}

impl CardHeader {
    pub fn new() -> Self {
        Self {
            actions: None,
            children: Vec::new(),
        }
    }

    /// Controls or a badge at the end of the row.
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }
}

impl ParentElement for CardHeader {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CardHeader {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .flex()
            .items_start()
            .justify_between()
            .gap(tokens::SPACE_3)
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_3)
            .border_b_1()
            .border_color(cx.theme().colors.line)
            .child(div().min_w_0().children(self.children))
            .children(self.actions)
    }
}

/// The heading of a card, one step above the text.
#[derive(IntoElement)]
pub struct CardTitle {
    level: usize,
    text: SharedString,
}

impl CardTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self {
            level: 3,
            text: text.into(),
        }
    }

    /// Sets the heading level screen readers announce, 2 to 6. Default 3.
    pub fn level(mut self, level: usize) -> Self {
        self.level = level.clamp(2, 6);
        self
    }
}

impl RenderOnce for CardTitle {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let density = cx.theme().density;

        div()
            .id("card-title")
            .role(Role::Heading)
            .aria_level(self.level)
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(density.text_size() + px(1.0))
            .line_height(density.line_height())
            .child(self.text)
    }
}

#[derive(IntoElement)]
pub struct CardDescription {
    text: SharedString,
}

impl CardDescription {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for CardDescription {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();

        div()
            .mt(px(2.0))
            .text_color(theme.colors.ink_muted)
            .text_size(theme.density.text_size() - px(1.0))
            .line_height(theme.density.line_height() - px(2.0))
            .child(self.text)
    }
}

/// The body of a card. It takes the space the other parts leave.
#[derive(IntoElement)]
pub struct CardContent {
    children: Vec<AnyElement>,
}

impl CardContent {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl ParentElement for CardContent {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CardContent {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .flex_grow(1.0)
            .p(tokens::SPACE_4)
            .children(self.children)
    }
}

/// The bottom row of a card, on `surface`, with its buttons at the end.
#[derive(IntoElement)]
pub struct CardFooter {
    children: Vec<AnyElement>,
}

impl CardFooter {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl ParentElement for CardFooter {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CardFooter {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .flex()
            .justify_end()
            .gap(tokens::SPACE_2)
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_3)
            .border_t_1()
            .border_color(colors.line)
            .bg(colors.surface)
            .children(self.children)
    }
}
