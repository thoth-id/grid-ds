use super::column;
use super::schedule_support::status_line;
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, KeyDownEvent, Render,
    SharedString, Window, prelude::*,
};
use grid_gpui::{Command, CommandGroup, CommandItem, IconName, ignores_shortcut};
use std::rc::Rc;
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
    keys: Sequence,
    status: SharedString,
}

/// The label of the command a shortcut runs.
pub fn command_for(shortcut: &str) -> &'static str {
    ITEMS.iter().find(|(_, found)| *found == Some(shortcut)).map(|(name, _)| *name).unwrap_or_default()
}

/// The shortcuts of `ITEMS`, for `Sequence::press`.
pub fn shortcuts() -> Vec<&'static str> {
    ITEMS.iter().filter_map(|(_, shortcut)| *shortcut).collect()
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

                if !page.focus.is_focused(window) || stroke.modifiers.shift || ignores_shortcut(event, window) {
                    return;
                }

                if let Some(shortcut) = page.keys.press(&stroke.key, &shortcuts()) {
                    page.status = format!("Ran: {}", command_for(shortcut)).into();
                    cx.notify();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(Command::new("command").groups(groups(ran(&page))))
            .child(status_line(&NOTE.into(), cx))
    }
}
