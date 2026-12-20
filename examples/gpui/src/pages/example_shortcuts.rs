//! The shortcuts of the gallery pages, declared once like an app would. Each page gives its element
//! the key context named here, so the same keys can mean something else on another page.

use gpui::App;
use grid_gpui::{ShortcutCatalog, ShortcutDef};

pub const COMMAND: &str = "CommandPage";
pub const COMMAND_DIALOG: &str = "CommandDialogPage";
pub const KEYBOARD_SHORTCUTS: &str = "KeyboardShortcutsPage";
pub const PAD: &str = "PadPage";
pub const SIDEBAR: &str = "SidebarPage";

/// Binds the shortcuts of every page. Call it once after `grid_gpui::init`.
pub fn bind(cx: &mut App) {
    let issues = catalog().bind(cx);

    assert!(
        issues.is_empty(),
        "the gallery shortcuts have problems: {issues:?}"
    );
}

fn catalog() -> ShortcutCatalog {
    let go = |page: &'static str, prefix: &'static str| {
        [
            ShortcutDef::new(format!("{prefix}.dashboard"), "g d", "Go to dashboard"),
            ShortcutDef::new(format!("{prefix}.projects"), "g p", "Go to projects"),
            ShortcutDef::new(format!("{prefix}.new"), "n", "New project"),
        ]
        .map(|def| def.within(page))
    };

    ShortcutCatalog::new(go(COMMAND, "command"))
        .extend(ShortcutCatalog::new(go(COMMAND_DIALOG, "palette")))
        .extend(ShortcutCatalog::new(
            go(KEYBOARD_SHORTCUTS, "shortcuts")
                .map(|def| def.group("Site-wide"))
                .into_iter()
                .chain([
                    ShortcutDef::new("shortcuts.palette", "mod+k", "Open command palette")
                        .group("Site-wide")
                        .within(KEYBOARD_SHORTCUTS),
                    ShortcutDef::new("shortcuts.down", "j", "Move down")
                        .group("Lists")
                        .within(KEYBOARD_SHORTCUTS),
                    ShortcutDef::new("shortcuts.up", "k", "Move up")
                        .group("Lists")
                        .within(KEYBOARD_SHORTCUTS),
                    ShortcutDef::new("shortcuts.open", "o", "Open")
                        .group("Lists")
                        .within(KEYBOARD_SHORTCUTS),
                ]),
        ))
        .extend(ShortcutCatalog::new([
            ShortcutDef::new("sidebar.dashboard", "g d", "Dashboard").within(SIDEBAR),
            ShortcutDef::new("sidebar.inbox", "g i", "Inbox").within(SIDEBAR),
            ShortcutDef::new("sidebar.projects", "g p", "Projects").within(SIDEBAR),
        ]))
        .extend(ShortcutCatalog::new([
            ShortcutDef::new("pad.applause", "q", "Applause").within(PAD),
            ShortcutDef::new("pad.drum", "w", "Drum roll").within(PAD),
            ShortcutDef::new("pad.rimshot", "e", "Rimshot").within(PAD),
        ]))
}
