use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{Command, CommandGroup, CommandItem, IconName};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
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

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(Command::new("command").groups(groups()))
}
