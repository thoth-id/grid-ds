use super::command::groups;
use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{Button, Command, CommandDialog};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().child(
        CommandDialog::new("palette", Command::new("palette-command").groups(groups()))
            .hotkey("k")
            .trigger(Button::new("open", "Open command menu")),
    )
}
