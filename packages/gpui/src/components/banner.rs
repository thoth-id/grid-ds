use super::alert::tone_icon;
use super::badge::tone_paint;
use super::button::ButtonVariant;
use super::icon::Icon;
use super::icon_button::IconButton;
use super::{Size, Tone};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*,
};

/// The tones of a banner. A banner has no `Success`: say that in a toast.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum BannerTone {
    #[default]
    Neutral,
    Info,
    Warning,
    Danger,
}

impl From<BannerTone> for Tone {
    fn from(tone: BannerTone) -> Self {
        match tone {
            BannerTone::Neutral => Self::Neutral,
            BannerTone::Info => Self::Info,
            BannerTone::Warning => Self::Warning,
            BannerTone::Danger => Self::Danger,
        }
    }
}

type CloseHandler = Box<dyn Fn(&mut Window, &mut App)>;

/// A notice across the whole page, such as a maintenance window. Build it from `BannerTitle`
/// and `BannerContent`, and add `actions` after the text.
#[derive(IntoElement)]
pub struct Banner {
    id: ElementId,
    actions: Option<AnyElement>,
    children: Vec<AnyElement>,
    dismissible: bool,
    icon: Option<IconName>,
    on_close: Option<CloseHandler>,
    tone: BannerTone,
}

impl Banner {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            actions: None,
            children: Vec::new(),
            dismissible: false,
            icon: None,
            on_close: None,
            tone: BannerTone::default(),
        }
    }

    /// Sets a button at the end of the text.
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }

    /// Adds a close button that hides the banner for good.
    pub fn dismissible(mut self, dismissible: bool) -> Self {
        self.dismissible = dismissible;
        self
    }

    /// Replaces the icon of the tone.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Runs when the user closes the banner.
    pub fn on_close(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_close = Some(Box::new(handler));
        self
    }

    pub fn tone(mut self, tone: BannerTone) -> Self {
        self.tone = tone;
        self
    }
}

impl ParentElement for Banner {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Banner {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let hidden = window.use_keyed_state(self.id.clone(), cx, |_, _| false);

        if *hidden.read(cx) {
            return div().into_any_element();
        }

        let theme = cx.theme();
        let tone = Tone::from(self.tone);
        let paint = tone_paint(tone, &theme.colors);
        let icon_color = match tone {
            Tone::Neutral => theme.colors.ink_muted,
            _ => paint.text,
        };
        let urgent = matches!(self.tone, BannerTone::Warning | BannerTone::Danger);
        let density = theme.density;
        let on_close = self.on_close;
        let dismiss = self.dismissible.then(|| {
            IconButton::new(
                "dismiss",
                cx.text(Text::ExtrasBannerDismiss),
                IconName::Close,
            )
            .size(Size::Sm)
            .variant(ButtonVariant::Ghost)
            .on_click(move |_, window, cx| {
                hidden.update(cx, |hidden, cx| {
                    *hidden = true;
                    cx.notify();
                });

                if let Some(on_close) = &on_close {
                    on_close(window, cx);
                }
            })
        });

        div()
            .id(self.id)
            .role(if urgent { Role::Alert } else { Role::Status })
            .flex()
            .items_center()
            .gap(tokens::SPACE_3)
            .w_full()
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_2)
            .border_b_1()
            .border_color(theme.colors.line)
            .bg(match tone {
                Tone::Neutral => theme.colors.surface,
                _ => paint.background,
            })
            .text_color(theme.colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .child(
                div()
                    .text_color(icon_color)
                    .child(Icon::new(self.icon.unwrap_or_else(|| tone_icon(tone)))),
            )
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .flex_1()
                    .min_w_0()
                    .gap_x(tokens::SPACE_2)
                    .children(self.children),
            )
            .children(self.actions.map(|actions| div().flex_none().child(actions)))
            .children(dismiss)
            .into_any_element()
    }
}

/// The bold start of the text of a banner, such as "Scheduled maintenance."
#[derive(IntoElement)]
pub struct BannerTitle {
    text: SharedString,
}

impl BannerTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for BannerTitle {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div().font_weight(FontWeight::SEMIBOLD).child(self.text)
    }
}

/// The text of a banner.
#[derive(IntoElement)]
pub struct BannerContent {
    text: SharedString,
}

impl BannerContent {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for BannerContent {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div().child(self.text)
    }
}
