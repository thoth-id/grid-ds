use super::command::{Sequence, command_for, shortcuts};
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, IntoElement, KeyDownEvent, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{ActiveTheme, Button, KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem, OpenHandle, ignores_shortcut};

const HINT: &str = "Press G then D or P, or N, with the dialog closed.";

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    let dialog = OpenHandle::new(cx);

    dialog.open(window, cx);

    cx.new(|cx| Page {
        dialog,
        focus: cx.focus_handle(),
        keys: Sequence::default(),
        status: HINT.into(),
    })
    .into()
}

struct Page {
    dialog: OpenHandle,
    focus: FocusHandle,
    keys: Sequence,
    status: SharedString,
}

fn groups(cx: &App) -> [KeyboardShortcutsGroup; 2] {
    let palette = if cx.platform_info().is_mac() { "⌘K" } else { "Ctrl+K" };

    [
        KeyboardShortcutsGroup::new("Site-wide").items([
            KeyboardShortcutsItem::new("Open command palette", palette),
            KeyboardShortcutsItem::new("Show keyboard shortcuts", "?"),
            KeyboardShortcutsItem::new("Go to dashboard", "G D"),
            KeyboardShortcutsItem::new("Go to projects", "G P"),
            KeyboardShortcutsItem::new("New project", "N"),
        ]),
        KeyboardShortcutsGroup::new("Lists").items([
            KeyboardShortcutsItem::new("Move down", "J"),
            KeyboardShortcutsItem::new("Move up", "K"),
            KeyboardShortcutsItem::new("Open", "O").or("↵"),
        ]),
    ]
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the command
        // of a typed shortcut, unless `ignores_shortcut` says the user is typing or a layer is open.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let shortcut_groups = groups(cx);

        column()
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, window, cx| {
                let stroke = &event.keystroke;

                if stroke.modifiers.shift || ignores_shortcut(event, window) {
                    return;
                }

                if let Some(shortcut) = page.keys.press(&stroke.key, &shortcuts()) {
                    page.status = format!("Ran: {}", command_for(shortcut)).into();
                    cx.notify();
                }
            }))
            .child(
                row()
                    .child(Button::new("show", "Show keyboard shortcuts").on_click({
                        let dialog = self.dialog.clone();

                        move |_, window, cx| dialog.open(window, cx)
                    }))
                    .child(div().text_color(cx.theme().colors.ink_muted).child("or press ?")),
            )
            .child(status_line(&self.status, cx))
            .child(KeyboardShortcuts::new("shortcuts").handle(&self.dialog).groups(shortcut_groups))
    }
}
