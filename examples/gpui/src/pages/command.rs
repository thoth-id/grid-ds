use super::column;
use super::schedule_support::status_line;
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, KeyDownEvent, Render,
    SharedString, Window, prelude::*,
};
use grid_gpui::{Command, CommandGroup, CommandItem, IconName};
use std::time::{Duration, Instant};

const HINT: &str = "Pick a command with Enter, Tab or a click, or use a shortcut.";
const NOTE: &str = "Click outside the search field, then press G then D or P, or N. Typing in the field only searches.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        keys: Sequence::default(),
        status: HINT.into(),
    })
    .into()
}

/// Keys typed one after another, like "G P", each within a second of the last. Grid shows the hint
/// and the app binds it.
#[derive(Default)]
pub struct Sequence {
    keys: Vec<String>,
    at: Option<Instant>,
}

impl Sequence {
    /// Adds a key and returns the shortcut it completes, if any.
    pub fn press<'a>(&mut self, key: &str, shortcuts: &[&'a str]) -> Option<&'a str> {
        let now = Instant::now();

        if self.at.is_some_and(|at| now.duration_since(at) > Duration::from_secs(1)) {
            self.keys.clear();
        }

        self.at = Some(now);
        self.keys.push(key.to_uppercase());

        loop {
            let typed = self.keys.join(" ");

            if let Some(found) = shortcuts.iter().find(|shortcut| **shortcut == typed) {
                self.keys.clear();

                return Some(found);
            }

            if shortcuts.iter().any(|shortcut| shortcut.starts_with(&format!("{typed} "))) {
                return None;
            }

            if self.keys.len() < 2 {
                self.keys.clear();

                return None;
            }

            self.keys.drain(..self.keys.len() - 1);
        }
    }
}

pub fn groups() -> [CommandGroup; 2] {
    [
        CommandGroup::new("Pages").items([
            CommandItem::new("Dashboard").icon(IconName::Home).shortcut("G D"),
            CommandItem::new("Projects").icon(IconName::Folder).shortcut("G P"),
            CommandItem::new("Reports").icon(IconName::BarChart),
        ]),
        CommandGroup::new("Actions").items([
            CommandItem::new("New project").icon(IconName::Add).shortcut("N"),
            CommandItem::new("Invite member").icon(IconName::Person),
            CommandItem::new("Settings").icon(IconName::Tune).keywords("preferences"),
        ]),
    ]
}

const ITEMS: [(&str, Option<&str>); 6] = [
    ("Dashboard", Some("G D")),
    ("Projects", Some("G P")),
    ("Reports", None),
    ("New project", Some("N")),
    ("Invite member", None),
    ("Settings", None),
];

struct Page {
    focus: FocusHandle,
    keys: Sequence,
    status: SharedString,
}

fn page_groups(page: &Entity<Page>) -> [CommandGroup; 2] {
    let item = |label: &'static str, icon: IconName| {
        let page = page.clone();
        let shortcut = ITEMS.iter().find(|(name, _)| *name == label).and_then(|(_, shortcut)| *shortcut);
        let item = CommandItem::new(label).icon(icon).on_select(move |_, cx| {
            page.update(cx, |page, cx| {
                page.status = format!("Ran: {label}").into();
                cx.notify();
            })
        });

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

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the command
        // of a typed shortcut, except while the search field has focus.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let page = cx.entity();

        column()
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, window, cx| {
                let stroke = &event.keystroke;

                if !page.focus.is_focused(window) || stroke.modifiers.modified() {
                    return;
                }

                let shortcuts: Vec<&str> = ITEMS.iter().filter_map(|(_, shortcut)| *shortcut).collect();

                if let Some(shortcut) = page.keys.press(&stroke.key, &shortcuts) {
                    let label = ITEMS.iter().find(|(_, found)| *found == Some(shortcut)).map(|(name, _)| *name);

                    page.status = format!("Ran: {}", label.unwrap_or_default()).into();
                    cx.notify();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(Command::new("command").groups(page_groups(&page)))
            .child(status_line(&NOTE.into(), cx))
    }
}
