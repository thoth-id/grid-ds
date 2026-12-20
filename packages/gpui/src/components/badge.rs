use super::Tone;
use super::icon::Icon;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    App, FontWeight, Hsla, IntoElement, RenderOnce, SharedString, Window, div, prelude::*, px,
};

/// The colours of a status: its text, its tint and the border that merges with the tint.
#[derive(Clone, Copy)]
pub(crate) struct TonePaint {
    pub text: Hsla,
    pub background: Hsla,
    pub border: Hsla,
}

pub(crate) fn tone_paint(tone: Tone, colors: &Colors) -> TonePaint {
    let tinted = |text, background| TonePaint {
        text,
        background,
        border: background,
    };

    match tone {
        Tone::Neutral => TonePaint {
            text: colors.ink,
            background: colors.surface,
            border: colors.line,
        },
        Tone::Info => tinted(colors.info, colors.info_bg),
        Tone::Success => tinted(colors.success, colors.success_bg),
        Tone::Warning => tinted(colors.warning, colors.warning_bg),
        Tone::Danger => tinted(colors.danger, colors.danger_bg),
    }
}

/// A short status in lists and tables. The text says the state; the colour only backs it up.
#[derive(IntoElement)]
pub struct Badge {
    label: SharedString,
    dot: bool,
    icon: Option<IconName>,
    tone: Tone,
}

impl Badge {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            dot: false,
            icon: None,
            tone: Tone::default(),
        }
    }

    /// Sets a small square before the label, for states that change, such as Paid or Overdue.
    pub fn dot(mut self, dot: bool) -> Self {
        self.dot = dot;
        self
    }

    /// Sets a 12px icon before the label.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for Badge {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let (height, padding, text_size) = match theme.density {
            Density::Comfortable => (px(24.0), px(8.0), px(13.0)),
            Density::Compact | Density::Default => (px(20.0), px(6.0), px(12.0)),
        };
        let paint = tone_paint(self.tone, &theme.colors);

        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(tokens::SPACE_1)
            .h(height)
            .px(padding)
            .border_1()
            .border_color(paint.border)
            .bg(paint.background)
            .text_color(paint.text)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .line_height(text_size)
            .whitespace_nowrap()
            .when(self.dot, |badge| {
                badge.child(div().flex_none().size(px(6.0)).bg(paint.text))
            })
            .when_some(self.icon, |badge, icon| {
                badge.child(Icon::new(icon).size(px(12.0)))
            })
            .child(self.label)
    }
}
