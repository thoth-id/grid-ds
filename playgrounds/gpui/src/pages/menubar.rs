use super::menu_shortcuts::{Shortcut, pressed};
use super::schedule_support::status_line;
use super::{block, column, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, KeyDownEvent, Render,
    SharedString, Window, div, prelude::*, px,
};
use grid_gpui::{ActionTone, ActiveTheme, IconName, MenuItem, Menubar, MenubarMenu, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Menus", view: menus },
];

const BINDINGS: [(Shortcut, &str); 8] = [
    (Shortcut::secondary("o"), "Open session..."),
    (Shortcut::secondary("s"), "Save"),
    (Shortcut::secondary("e"), "Export mixdown..."),
    (Shortcut::secondary("z"), "Undo"),
    (Shortcut::secondary_shift("z"), "Redo"),
    (Shortcut::secondary("d"), "Duplicate channel"),
    (Shortcut::secondary_shift("m"), "Show meters"),
    (Shortcut::secondary_shift("l"), "Show routing"),
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        open: Some("3".into()),
        status: format!("Press {} to save, or pick an item.", BINDINGS[1].0.hint(cx)).into(),
    })
    .into()
}

struct Page {
    focus: FocusHandle,
    open: Option<SharedString>,
    status: SharedString,
}

fn item(page: &Entity<Page>, label: &'static str, cx: &App) -> MenuItem {
    let select = page.clone();
    let item = MenuItem::new(label).on_select(move |_, cx| {
        select.update(cx, |page, cx| {
            page.status = format!("Ran: {label}").into();
            cx.notify();
        })
    });

    match BINDINGS.iter().find(|(_, name)| *name == label) {
        Some((shortcut, _)) => item.shortcut(shortcut.hint(cx)),
        None => item,
    }
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the item of
        // a pressed shortcut, also while a menu has the focus. It closes the open menu, as a click
        // on the row does.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let muted = cx.theme().colors.ink_muted;
        let page = cx.entity();
        let change = page.clone();
        let item = |label: &'static str| item(&page, label, cx);
        let menubar = Menubar::new("app")
            .label("Application")
            .value(self.open.clone())
            .on_value_change(move |value, _, cx| {
                change.update(cx, |page, cx| {
                    page.open = value;
                    cx.notify();
                })
            })
            .menu(MenubarMenu::new("File").items([
                item("New session"),
                item("Open session..."),
                item("Save").icon(IconName::Save),
                MenuItem::separator(),
                item("Export mixdown...").icon(IconName::Download),
                item("Import audio").icon(IconName::Upload).disabled(true),
            ]))
            .menu(MenubarMenu::new("Edit").items([
                item("Undo"),
                item("Redo"),
                MenuItem::separator(),
                item("Duplicate channel"),
                item("Delete channel")
                    .icon(IconName::Delete)
                    .tone(ActionTone::Danger),
            ]))
            .menu(MenubarMenu::new("View").items([
                MenuItem::label("Panels"),
                item("Show meters"),
                item("Show routing"),
                MenuItem::separator(),
                item("Zoom in"),
                item("Zoom out"),
            ]))
            .menu(MenubarMenu::new("Channel").items([
                item("Mute").icon(IconName::VolumeUp),
                item("Solo").icon(IconName::Headphones),
                item("Arm for recording").icon(IconName::Mic),
            ]))
            .menu(MenubarMenu::new("Help").items([
                item("Keyboard shortcuts"),
                item("Documentation").icon(IconName::Help),
            ]));

        column()
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, _, cx| {
                if let Some(label) = pressed(&BINDINGS, &event.keystroke, cx) {
                    page.status = format!("Ran: {label}").into();
                    page.open = None;
                    cx.notify();
                    cx.stop_propagation();
                }
            }))
            .child(
                div()
                    .text_size(px(13.0))
                    .line_height(px(20.0))
                    .text_color(muted)
                    .child("Left and Right move between menus while one is open. Esc closes and returns focus to the menu name."),
            )
            .child(status_line(&self.status, cx))
            .child(menubar)
    }
}

fn file() -> MenubarMenu {
    MenubarMenu::new("File").items([
        MenuItem::new("New session").shortcut("Ctrl+N"),
        MenuItem::new("Open session...").shortcut("Ctrl+O"),
        MenuItem::new("Save").icon(IconName::Save).shortcut("Ctrl+S"),
        MenuItem::separator(),
        MenuItem::new("Import audio")
            .icon(IconName::Upload)
            .disabled(true),
    ])
}

fn edit() -> MenubarMenu {
    MenubarMenu::new("Edit").items([
        MenuItem::new("Undo").shortcut("Ctrl+Z"),
        MenuItem::new("Redo").shortcut("Ctrl+Shift+Z"),
        MenuItem::separator(),
        MenuItem::new("Delete channel")
            .icon(IconName::Delete)
            .tone(ActionTone::Danger),
    ])
}

fn help() -> MenubarMenu {
    MenubarMenu::new("Help").items([
        MenuItem::new("Keyboard shortcuts").shortcut("?"),
        MenuItem::new("Documentation").icon(IconName::Help),
    ])
}

fn menus(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .gap(tokens::SPACE_6)
                .child(block(
                    "Two menus",
                    row().child(Menubar::new("two").label("Short").menu(file()).menu(help())),
                    cx,
                ))
                .child(block(
                    "Three menus",
                    row().child(
                        Menubar::new("three")
                            .label("Application")
                            .menu(file())
                            .menu(edit())
                            .menu(help()),
                    ),
                    cx,
                ))
                .child(block(
                    "Group label",
                    row().child(Menubar::new("label").label("Panels").menu(
                        MenubarMenu::new("View").items([
                            MenuItem::label("Panels"),
                            MenuItem::new("Show meters").shortcut("M"),
                            MenuItem::new("Show routing").shortcut("R"),
                        ]),
                    )),
                    cx,
                ))
        },
        cx,
    )
}
