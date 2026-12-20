use crate::density::Density;
use crate::tokens::Colors;
use gpui::{App, Global, WindowAppearance};

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Appearance {
    #[default]
    Light,
    Dark,
}

impl From<WindowAppearance> for Appearance {
    fn from(appearance: WindowAppearance) -> Self {
        match appearance {
            WindowAppearance::Light | WindowAppearance::VibrantLight => Self::Light,
            WindowAppearance::Dark | WindowAppearance::VibrantDark => Self::Dark,
        }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct Theme {
    pub appearance: Appearance,
    pub colors: Colors,
    pub density: Density,
}

impl Global for Theme {}

impl Theme {
    pub fn new(appearance: Appearance, density: Density) -> Self {
        let colors = match appearance {
            Appearance::Light => Colors::light(),
            Appearance::Dark => Colors::dark(),
        };

        Self {
            appearance,
            colors,
            density,
        }
    }

    /// Makes this the theme of the app and redraws every window.
    pub fn apply(self, cx: &mut App) {
        let base = gpui_base::Theme::global_mut(cx);
        base.appearance = match self.appearance {
            Appearance::Light => gpui_base::ThemeAppearance::Light,
            Appearance::Dark => gpui_base::ThemeAppearance::Dark,
        };
        base.tokens.colors = base_colors(&self.colors);

        cx.set_global(self);
        cx.refresh_windows();
    }
}

/// The Grid colours in the roles `gpui_base` reads for text, carets and selections.
fn base_colors(colors: &Colors) -> gpui_base::ColorTokens {
    let mut base = gpui_base::ColorTokens::default();

    base.background = colors.bg;
    base.foreground = colors.ink;
    base.surface = colors.bg;
    base.surface_foreground = colors.ink;
    base.primary = colors.primary;
    base.primary_foreground = colors.on_primary;
    base.secondary = colors.surface_hover;
    base.secondary_foreground = colors.ink;
    base.muted = colors.surface;
    base.muted_foreground = colors.ink_subtle;
    base.accent = colors.surface_hover;
    base.accent_foreground = colors.ink;
    base.destructive = colors.danger;
    base.destructive_foreground = colors.on_danger;
    base.border = colors.line;
    base.input = colors.line_strong;
    base.ring = colors.focus;
    base.selection = colors.focus.opacity(0.2);

    base
}

pub trait ActiveTheme {
    /// Returns the theme of the app. Panics if [`crate::init`] was not called.
    fn theme(&self) -> &Theme;
}

impl ActiveTheme for App {
    fn theme(&self) -> &Theme {
        self.global::<Theme>()
    }
}
