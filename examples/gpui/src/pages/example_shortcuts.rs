//! The shortcuts of the gallery pages, declared once like an app would. Each page gives its element
//! the key context named here, so the same keys can mean something else on another page.

use gpui::App;
use grid_gpui::{ShortcutCatalog, ShortcutDef};

pub const COMMAND: &str = "CommandPage";
pub const COMMAND_DIALOG: &str = "CommandDialogPage";
pub const INVOICES: &str = "InvoicesList";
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
        .extend(ShortcutCatalog::new([
            ShortcutDef::new("shortcuts.dashboard", "g d", "Go to dashboard")
                .group("Navigation")
                .within(KEYBOARD_SHORTCUTS),
            ShortcutDef::new("shortcuts.projects", "g p", "Go to projects")
                .group("Navigation")
                .within(KEYBOARD_SHORTCUTS),
            ShortcutDef::new("shortcuts.new", "n", "New project")
                .group("Projects")
                .within(KEYBOARD_SHORTCUTS),
            ShortcutDef::new("invoices.new", "n", "New invoice")
                .group("Invoices")
                .within(INVOICES),
            ShortcutDef::new("invoices.next", "j", "Next invoice")
                .group("Invoices")
                .within(INVOICES),
            ShortcutDef::new("invoices.prev", "k", "Previous invoice")
                .group("Invoices")
                .within(INVOICES),
        ]))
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
