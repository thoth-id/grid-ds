use super::column;
use super::example_shortcuts::COMMAND;
use super::schedule_support::status_line;
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, Render, SharedString, Window,
    prelude::*,
};
use grid_gpui::{Command, CommandGroup, CommandItem, IconName, ShortcutsExt};
use std::rc::Rc;

const HINT: &str = "Pick a command with Enter, Tab or a click, or use a shortcut.";
const NOTE: &str = "Click outside the search field, then press G then D or P, or N. Typing in the field only searches.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        status: HINT.into(),
    })
    .into()
}

pub const ITEMS: [(&str, Option<&str>); 6] = [
    ("Dashboard", Some("G D")),
    ("Projects", Some("G P")),
    ("Reports", None),
    ("New project", Some("N")),
    ("Invite member", None),
    ("Settings", None),
];

struct Page {
    focus: FocusHandle,
    status: SharedString,
}

/// The example groups; `run` gets the label of the picked command.
pub fn groups(run: Rc<dyn Fn(&'static str, &mut App)>) -> [CommandGroup; 2] {
    let item = |label: &'static str, icon: IconName| {
        let run = run.clone();
        let shortcut = ITEMS.iter().find(|(name, _)| *name == label).and_then(|(_, shortcut)| *shortcut);
        let item = CommandItem::new(label).icon(icon).on_select(move |_, cx| run(label, cx));

        match shortcut {
            Some(shortcut) => item.shortcut(shortcut),
            None => item,
        }
    };

    [
        CommandGroup::new("Pages").items([
            item("Dashboard", IconName::Home),
            item("Projects", IconName::Folder),
            item("Reports", IconName::BarChart),
        ]),
        CommandGroup::new("Actions").items([
            item("New project", IconName::Add),
            item("Invite member", IconName::Person),
            item("Settings", IconName::Tune).keywords("preferences"),
        ]),
    ]
}

fn ran(page: &Entity<Page>) -> Rc<dyn Fn(&'static str, &mut App)> {
    let page = page.clone();

    Rc::new(move |label, cx| {
        page.update(cx, |page, cx| {
            page.status = format!("Ran: {label}").into();
            cx.notify();
        })
    })
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // The page takes focus when nothing has it. Its shortcuts come from the catalog in
        // `example_shortcuts.rs` and never run while the search field has focus.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let page = cx.entity();
        let run = ran(&page);
        let shortcut = |label: &'static str| {
            let run = run.clone();

            move |_: &mut Window, cx: &mut App| run(label, cx)
        };

        column()
            .key_context(COMMAND)
            .track_focus(&self.focus)
            .on_shortcut("command.dashboard", shortcut("Dashboard"))
            .on_shortcut("command.projects", shortcut("Projects"))
            .on_shortcut("command.new", shortcut("New project"))
            .child(status_line(&self.status, cx))
            .child(Command::new("command").groups(groups(run.clone())))
            .child(status_line(&NOTE.into(), cx))
    }
}
