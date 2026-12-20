use super::Tone;
use super::badge::tone_paint;
use super::icon::Icon;
use crate::icon_name::IconName;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, FontWeight, IntoElement, ParentElement, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};

/// How screen readers treat an alert. The default follows the tone: `Alert` for warnings
/// and dangers, `Status` for the rest.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum AlertRole {
    /// Interrupts the user at once.
    Alert,
    /// Static information the user finds when they read the page.
    Note,
    /// Announced politely when it appears.
    Status,
}

pub(crate) fn tone_icon(tone: Tone) -> IconName {
    match tone {
        Tone::Neutral | Tone::Info => IconName::Info,
        Tone::Success => IconName::CheckCircle,
        Tone::Warning => IconName::Warning,
        Tone::Danger => IconName::Error,
    }
}

/// A notice inside the page. Build it from `AlertTitle` and `AlertContent`, and add `actions` at
/// the end.
#[derive(IntoElement)]
pub struct Alert {
    actions: Option<AnyElement>,
    children: Vec<AnyElement>,
    role: Option<Option<AlertRole>>,
    tone: Tone,
}

impl Alert {
    pub fn new() -> Self {
        Self {
            actions: None,
            children: Vec::new(),
            role: None,
            tone: Tone::default(),
        }
    }

    /// Sets a button or two at the end of the row.
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Replaces the role that follows the tone. Pass `None` for an alert that is not announced at
    /// all.
    pub fn role(mut self, role: Option<AlertRole>) -> Self {
        self.role = Some(role);
        self
    }
}

impl ParentElement for Alert {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Alert {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let paint = tone_paint(self.tone, &theme.colors);
        let role = self.role.unwrap_or(match self.tone {
            Tone::Danger | Tone::Warning => Some(AlertRole::Alert),
            _ => Some(AlertRole::Status),
        });
        let icon_color = match self.tone {
            Tone::Neutral => theme.colors.ink_muted,
            _ => paint.text,
        };
        let density = theme.density;

        div()
            .id("alert")
            .when_some(role, |alert, role| {
                alert.role(match role {
                    AlertRole::Alert => Role::Alert,
                    AlertRole::Note => Role::Note,
                    AlertRole::Status => Role::Status,
                })
            })
            .flex()
            .items_start()
            .gap(tokens::SPACE_3)
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_3)
            .border_1()
            .border_color(theme.colors.line)
            .bg(match self.tone {
                Tone::Neutral => theme.colors.surface,
                _ => paint.background,
            })
            .text_color(theme.colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .child(
                div()
                    .mt((density.line_height() - px(16.0)) / 2.0)
                    .text_color(icon_color)
                    .child(Icon::new(tone_icon(self.tone))),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .text_color(paint.text)
                    .children(self.children),
            )
            .children(self.actions.map(|actions| div().flex_none().child(actions)))
    }
}

/// The bold first line of an alert, in the colour of its tone.
#[derive(IntoElement)]
pub struct AlertTitle {
    text: SharedString,
}

impl AlertTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for AlertTitle {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div().font_weight(FontWeight::SEMIBOLD).child(self.text)
    }
}

/// The text of an alert, in `ink`.
#[derive(IntoElement)]
pub struct AlertContent {
    text: SharedString,
}

impl AlertContent {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for AlertContent {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div().text_color(cx.theme().colors.ink).child(self.text)
    }
}
