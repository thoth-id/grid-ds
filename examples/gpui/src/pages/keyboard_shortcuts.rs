use super::example_shortcuts::KEYBOARD_SHORTCUTS;
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{ActiveTheme, Button, KeyboardShortcuts, OpenHandle, ShortcutsExt};

const HINT: &str = "Press G then D or P, or N, with the dialog closed.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    let dialog = OpenHandle::new(cx);

    cx.new(|cx| Page {
        dialog,
        focus: cx.focus_handle(),
        shown: false,
        status: HINT.into(),
    })
    .into()
}

struct Page {
    dialog: OpenHandle,
    focus: FocusHandle,
    /// Whether the dialog was opened for the first picture.
    shown: bool,
    status: SharedString,
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // The page takes focus when nothing has it. Its shortcuts come from the catalog in
        // `example_shortcuts.rs`, and the dialog without `groups` lists the ones that work here.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        } else if !self.shown {
            // Open once the page has focus, so the list shows what works there.
            self.shown = true;
            self.dialog.open(window, cx);
        }

        let page = cx.entity();
        let shortcut = |label: &'static str| {
            let page = page.clone();

            move |_: &mut Window, cx: &mut App| {
                page.update(cx, |page, cx| {
                    page.status = format!("Ran: {label}").into();
                    cx.notify();
                })
            }
        };

        column()
            .key_context(KEYBOARD_SHORTCUTS)
            .track_focus(&self.focus)
            .on_shortcut("shortcuts.dashboard", shortcut("Dashboard"))
            .on_shortcut("shortcuts.projects", shortcut("Projects"))
            .on_shortcut("shortcuts.new", shortcut("New project"))
            .on_shortcut("shortcuts.down", shortcut("Move down"))
            .on_shortcut("shortcuts.up", shortcut("Move up"))
            .on_shortcut("shortcuts.open", shortcut("Open"))
            .child(
                row()
                    .child(Button::new("show", "Show keyboard shortcuts").on_click({
                        let dialog = self.dialog.clone();

                        move |_, window, cx| dialog.open(window, cx)
                    }))
                    .child(div().text_color(cx.theme().colors.ink_muted).child("or press ?")),
            )
            .child(status_line(&self.status, cx))
            .child(KeyboardShortcuts::new("shortcuts").handle(&self.dialog))
    }
}
