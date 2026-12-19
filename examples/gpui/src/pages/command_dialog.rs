use super::command::{Sequence, command_for, groups, shortcuts};
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, IntoElement, KeyDownEvent, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{Button, Command, CommandDialog, OpenHandle, ignores_shortcut};
use std::rc::Rc;

const NOTE: &str = "With the menu closed, press G then D or P, or N. In the menu, typing only searches.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        keys: Sequence::default(),
        palette: OpenHandle::new(cx),
        status: format!("Press {} K, or pick a command.", if cx.platform_info().is_mac() { "⌘" } else { "Ctrl" }).into(),
    })
    .into()
}

struct Page {
    focus: FocusHandle,
    keys: Sequence,
    palette: OpenHandle,
    status: SharedString,
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the command
        // of a typed shortcut while the menu is closed.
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

        column()
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, window, cx| {
                let stroke = &event.keystroke;

                if page.palette.is_open(cx) || stroke.modifiers.shift || ignores_shortcut(event, window) {
                    return;
                }

                if let Some(shortcut) = page.keys.press(&stroke.key, &shortcuts()) {
                    page.status = format!("Ran: {}", command_for(shortcut)).into();
                    cx.notify();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(
                row().child(
                    CommandDialog::new("palette", Command::new("palette-command").groups(groups(run)))
                        .hotkey("k")
                        .handle(&self.palette)
                        .trigger(Button::new("open", "Open command menu")),
                ),
            )
            .child(status_line(&NOTE.into(), cx))
    }
}
