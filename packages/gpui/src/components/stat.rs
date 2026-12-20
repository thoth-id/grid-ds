use super::Tone;
use super::badge::Badge;
use super::card::card_frame;
use crate::icon_name::IconName;
use crate::shared::tabular;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window, div,
    prelude::*, px,
};

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StatTrend {
    Down,
    #[default]
    Flat,
    Up,
}

/// Which direction of change is good news.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StatGood {
    Down,
    #[default]
    Up,
}

/// One metric: a label, a big value and, under it, the change with its context.
/// The colour of the change says good or bad, not up or down.
#[derive(IntoElement)]
pub struct Stat {
    label: SharedString,
    value: SharedString,
    caption: Option<SharedString>,
    delta: Option<SharedString>,
    good: StatGood,
    sparkline: Option<AnyElement>,
    tone: Option<Tone>,
    trend: StatTrend,
}

impl Stat {
    pub fn new(label: impl Into<SharedString>, value: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            value: value.into(),
            caption: None,
            delta: None,
            good: StatGood::default(),
            sparkline: None,
            tone: None,
            trend: StatTrend::default(),
        }
    }

    /// Context for the change, such as "vs. last 30 days".
    pub fn caption(mut self, caption: impl Into<SharedString>) -> Self {
        self.caption = Some(caption.into());
        self
    }

    /// Sets the change, such as "+12.4%". Set the `trend` with it.
    pub fn delta(mut self, delta: impl Into<SharedString>) -> Self {
        self.delta = Some(delta.into());
        self
    }

    /// Sets which direction is good. A change the other way is `Danger`. Default `Up`.
    pub fn good(mut self, good: StatGood) -> Self {
        self.good = good;
        self
    }

    /// Sets a small chart under the figures.
    pub fn sparkline(mut self, sparkline: impl IntoElement) -> Self {
        self.sparkline = Some(sparkline.into_any_element());
        self
    }

    /// Replaces the tone that follows `trend` and `good`.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = Some(tone);
        self
    }

    pub fn trend(mut self, trend: StatTrend) -> Self {
        self.trend = trend;
        self
    }
}

impl RenderOnce for Stat {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let tone = self.tone.unwrap_or(match (self.trend, self.good) {
            (StatTrend::Flat, _) => Tone::Neutral,
            (StatTrend::Up, StatGood::Up) | (StatTrend::Down, StatGood::Down) => Tone::Success,
            _ => Tone::Danger,
        });
        let (icon, direction) = match self.trend {
            StatTrend::Down => (IconName::ArrowDownward, Text::ExtrasStatDown),
            StatTrend::Flat => (IconName::Remove, Text::ExtrasStatFlat),
            StatTrend::Up => (IconName::ArrowUpward, Text::ExtrasStatUp),
        };
        let direction = cx.text(direction);
        let theme = cx.theme();
        let caption_size = theme.density.text_size() - px(1.0);
        let mut summary = format!("{}: {}", self.label, self.value);

        if let Some(delta) = &self.delta {
            summary.push_str(&format!(", {direction} {delta}"));
        }

        if let Some(caption) = &self.caption {
            summary.push_str(&format!(", {caption}"));
        }

        card_frame(cx)
            .id(self.label.clone())
            .role(Role::Group)
            .aria_label(summary)
            .p(tokens::SPACE_4)
            .gap(tokens::SPACE_1)
            .child(
                div()
                    .text_color(theme.colors.ink_muted)
                    .text_size(caption_size)
                    .child(self.label),
            )
            .child(
                div()
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_size(px(24.0))
                    .line_height(px(30.0))
                    .font_features(tabular())
                    .whitespace_nowrap()
                    .child(self.value),
            )
            .when(self.delta.is_some() || self.caption.is_some(), |stat| {
                stat.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .items_center()
                        .gap(tokens::SPACE_2)
                        .mt(tokens::SPACE_1)
                        .text_color(theme.colors.ink_muted)
                        .text_size(caption_size)
                        .children(
                            self.delta
                                .map(|delta| Badge::new(delta).tone(tone).icon(icon)),
                        )
                        .children(
                            self.caption
                                .map(|caption| div().whitespace_nowrap().child(caption)),
                        ),
                )
            })
            .children(
                self.sparkline
                    .map(|sparkline| div().mt(tokens::SPACE_3).child(sparkline)),
            )
    }
}
