use gpui::{App, Keystroke};

/// A key an app binds to a menu item. Grid shows the hint and does not bind it.
#[derive(Clone, Copy)]
pub struct Shortcut {
    key: &'static str,
    secondary: bool,
    shift: bool,
}

impl Shortcut {
    /// Cmd on macOS, Ctrl elsewhere, plus the key.
    pub const fn secondary(key: &'static str) -> Self {
        Self {
            key,
            secondary: true,
            shift: false,
        }
    }

    pub const fn secondary_shift(key: &'static str) -> Self {
        Self {
            key,
            secondary: true,
            shift: true,
        }
    }

    /// Returns a key alone, such as F2.
    pub const fn plain(key: &'static str) -> Self {
        Self {
            key,
            secondary: false,
            shift: false,
        }
    }

    /// Returns the hint for this platform: "⌘E" and "⇧⌘Z" on macOS, "Ctrl+E" and "Ctrl+Shift+Z"
    /// elsewhere.
    pub fn hint(&self, cx: &App) -> String {
        let key = self.key.to_uppercase();

        match (self.secondary, cx.platform_info().is_mac()) {
            (false, _) => key,
            (true, true) => format!("{}⌘{key}", if self.shift { "⇧" } else { "" }),
            (true, false) => format!("Ctrl+{}{key}", if self.shift { "Shift+" } else { "" }),
        }
    }

    pub fn matches(&self, keystroke: &Keystroke, cx: &App) -> bool {
        let modifiers = &keystroke.modifiers;

        keystroke.key == self.key
            && modifiers.shift == self.shift
            && !modifiers.alt
            && modifiers.secondary(cx) == self.secondary
            && (self.secondary || !(modifiers.control || modifiers.platform))
    }
}

/// Returns the label of the first binding that the keystroke presses.
pub fn pressed(
    bindings: &[(Shortcut, &'static str)],
    keystroke: &Keystroke,
    cx: &App,
) -> Option<&'static str> {
    bindings
        .iter()
        .find(|(shortcut, _)| shortcut.matches(keystroke, cx))
        .map(|(_, label)| *label)
}
