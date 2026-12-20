use super::command::groups;
use super::example_shortcuts::COMMAND_DIALOG;
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, IntoElement, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{Button, Command, CommandDialog, OpenHandle, ShortcutsExt};
use std::rc::Rc;

const NOTE: &str = "With the menu closed, press G then D or P, or N. In the menu, typing only searches.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        palette: OpenHandle::new(cx),
        status: format!("Press {} K, or pick a command.", if cx.platform_info().is_mac() { "⌘" } else { "Ctrl" }).into(),
    })
    .into()
}

struct Page {
    focus: FocusHandle,
    palette: OpenHandle,
    status: SharedString,
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // The page takes focus when nothing has it. Its shortcuts come from the catalog in
        // `example_shortcuts.rs`; they never run while the menu is open, which has a text field.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let page = cx.entity();
        let run = Rc::new(move |label: &'static str, cx: &mut App| {
            page.update(cx, |page, cx| {
                page.status = format!("Ran: {label}").into();
                cx.notify();
            })
        });
        let shortcut = |label: &'static str| {
            let run = run.clone();

            move |_: &mut Window, cx: &mut App| run(label, cx)
        };

        column()
            .key_context(COMMAND_DIALOG)
            .track_focus(&self.focus)
            .on_shortcut("palette.dashboard", shortcut("Dashboard"))
            .on_shortcut("palette.projects", shortcut("Projects"))
            .on_shortcut("palette.new", shortcut("New project"))
            .child(status_line(&self.status, cx))
            .child(
                row().child(
                    CommandDialog::new("palette", Command::new("palette-command").groups(groups(run.clone())))
                        .hotkey("k")
                        .handle(&self.palette)
                        .trigger(Button::new("open", "Open command menu")),
                ),
            )
            .child(status_line(&NOTE.into(), cx))
    }
}
