use super::Size;
use super::icon::Icon;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, FontWeight, ImageSource, IntoElement, ObjectFit, RenderOnce, Role, SharedString,
    StyledImage, Window, div, img, prelude::*, px,
};

/// A person or team, as a square. Shows the picture, else the initials, else a person icon.
#[derive(IntoElement)]
pub struct Avatar {
    name: Option<SharedString>,
    size: Size,
    src: Option<ImageSource>,
}

impl Avatar {
    pub fn new() -> Self {
        Self {
            name: None,
            size: Size::default(),
            src: None,
        }
    }

    /// Gives the initials and the accessible name.
    pub fn name(mut self, name: impl Into<SharedString>) -> Self {
        self.name = Some(name.into());
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    /// Falls back to the initials when the picture does not load.
    pub fn src(mut self, src: impl Into<ImageSource>) -> Self {
        self.src = Some(src.into());
        self
    }
}

fn initials(name: &str) -> String {
    name.split_whitespace()
        .take(2)
        .filter_map(|part| part.chars().next())
        .flat_map(char::to_uppercase)
        .collect()
}

impl RenderOnce for Avatar {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let scale = match theme.density {
            Density::Comfortable => 1.25,
            Density::Compact | Density::Default => 1.0,
        };
        let (side, text_size) = match self.size {
            Size::Sm => (24.0, 10.0),
            Size::Md => (32.0, 12.0),
            Size::Lg => (40.0, 14.0),
        };
        let name = self.name.unwrap_or_default();
        let initials = initials(&name);
        let label = if name.is_empty() {
            cx.text(Text::AvatarLabel)
        } else {
            name
        };
        let fallback = move || {
            if initials.is_empty() {
                Icon::new(IconName::Person).into_any_element()
            } else {
                initials.clone().into_any_element()
            }
        };

        div()
            .id("avatar")
            .role(Role::Image)
            .aria_label(label)
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(px(side * scale))
            .overflow_hidden()
            .bg(theme.colors.surface_pressed)
            .text_color(theme.colors.ink)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(px(text_size * scale))
            .line_height(px(text_size * scale))
            .child(match self.src {
                Some(src) => img(src)
                    .size_full()
                    .object_fit(ObjectFit::Cover)
                    .with_fallback(fallback)
                    .into_any_element(),
                None => fallback(),
            })
    }
}
