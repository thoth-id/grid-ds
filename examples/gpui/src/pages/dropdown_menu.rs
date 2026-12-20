use super::menu_shortcuts::{Shortcut, pressed};
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, KeyDownEvent, Render,
    SharedString, Window, prelude::*,
};
use grid_gpui::{ActionTone, ButtonVariant, DropdownMenu, IconName, MenuItem, tokens};

const EDIT: Shortcut = Shortcut::secondary("e");
const DUPLICATE: Shortcut = Shortcut::secondary("d");
const BINDINGS: [(Shortcut, &str); 2] = [(EDIT, "Edit"), (DUPLICATE, "Duplicate")];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        actions_open: true,
        focus: cx.focus_handle(),
        status: format!("Press {} or {}, or pick an item.", EDIT.hint(cx), DUPLICATE.hint(cx)).into(),
    })
    .into()
}

struct Page {
    actions_open: bool,
    focus: FocusHandle,
    status: SharedString,
}

impl Page {
    /// Shows what ran and closes the menu, as a click on the row does.
    fn run(&mut self, label: &str, cx: &mut Context<Self>) {
        self.status = format!("Ran: {label}").into();
        self.actions_open = false;
        cx.notify();
    }
}

fn item(page: &Entity<Page>, label: &'static str) -> MenuItem {
    let page = page.clone();

    MenuItem::new(label).on_select(move |_, cx| {
        page.update(cx, |page, cx| {
            page.status = format!("Ran: {label}").into();
            cx.notify();
        })
    })
}

fn set_open(page: &Entity<Page>, open: bool) -> impl Fn(&mut Window, &mut App) + 'static {
    let page = page.clone();

    move |_, cx| {
        page.update(cx, |page, cx| {
            page.actions_open = open;
            cx.notify();
        })
    }
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the item of
        // a pressed shortcut, also while a menu has the focus (it passes modified keys up).
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let page = cx.entity();
        let hint = |shortcut: Shortcut| shortcut.hint(cx);

        column()
            .gap(tokens::SPACE_4)
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, _, cx| {
                if let Some(label) = pressed(&BINDINGS, &event.keystroke, cx) {
                    page.run(label, cx);
                    cx.stop_propagation();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(
                row()
                    .items_start()
                    .child(
                        DropdownMenu::new("actions")
                            .label("Actions")
                            .default_open(true)
                            .open(self.actions_open)
                            .on_open(set_open(&page, true))
                            .on_close(set_open(&page, false))
                            .items([
                                item(&page, "Edit").shortcut(hint(EDIT)),
                                item(&page, "Duplicate").shortcut(hint(DUPLICATE)),
                                MenuItem::separator(),
                                MenuItem::label("Share"),
                                item(&page, "Copy link"),
                                MenuItem::new("Export CSV").disabled(true),
                                MenuItem::separator(),
                                item(&page, "Delete").tone(ActionTone::Danger),
                            ]),
                    )
                    .child(
                        DropdownMenu::new("more")
                            .icon(IconName::MoreVert)
                            .aria_label("More actions")
                            .variant(ButtonVariant::Ghost)
                            .items([
                                item(&page, "Rename").icon(IconName::Edit),
                                item(&page, "Download").icon(IconName::Download),
                            ]),
                    ),
            )
    }
}
