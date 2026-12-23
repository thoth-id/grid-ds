use super::menu_shortcuts::{Shortcut, pressed};
use super::schedule_support::status_line;
use super::{column, matrix, row, size, still, tone, variant};
use gpui::{
    AnyView, App, AppContext, Context, ElementId, Entity, FocusHandle, IntoElement, KeyDownEvent,
    Render, SharedString, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    ActionTone, ActiveTheme, Button, ButtonVariant, IconButton, IconName, Menu, MenuContext,
    MenuHandle, MenuItem, keyboard_focus, tokens,
};

const EDIT: Shortcut = Shortcut::secondary("e");
const DUPLICATE: Shortcut = Shortcut::secondary("d");
const BINDINGS: [(Shortcut, &str); 2] = [(EDIT, "Edit"), (DUPLICATE, "Duplicate")];

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "Items", view: items },
];

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    let area_menu = MenuHandle::new(cx);

    if super::is_still() {
        area_menu.open_at(point(px(560.0), px(90.0)), window, cx);
    }

    cx.new(|cx| Page {
        actions_open: true,
        area: cx.focus_handle().tab_stop(true),
        area_menu,
        focus: cx.focus_handle(),
        row: cx.focus_handle().tab_stop(true),
        row_menu: MenuHandle::new(cx),
        status: format!("Press {} or {}, or pick an item.", EDIT.hint(cx), DUPLICATE.hint(cx)).into(),
    })
    .into()
}

struct Page {
    actions_open: bool,
    area: FocusHandle,
    area_menu: MenuHandle,
    focus: FocusHandle,
    row: FocusHandle,
    row_menu: MenuHandle,
    status: SharedString,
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

        let colors = cx.theme().colors.clone();
        let page = cx.entity();
        let hint = |shortcut: Shortcut| shortcut.hint(cx);
        let ring = |focus: &FocusHandle| focus.is_focused(window) && keyboard_focus(window, cx);
        let context_items = |page: &Entity<Page>| {
            [
                item(page, "Open"),
                item(page, "Rename"),
                MenuItem::separator(),
                item(page, "Delete").tone(ActionTone::Danger),
            ]
        };

        let buttons = row()
            .items_start()
            .w(px(280.0))
            .child(
                Menu::new("actions")
                    .trigger(
                        Button::new("actions-button", "Actions")
                            .trailing_icon(IconName::ArrowDropDown),
                    )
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
                Menu::new("more")
                    .trigger(
                        IconButton::new("more-button", "More actions", IconName::MoreVert)
                            .variant(ButtonVariant::Ghost),
                    )
                    .items([
                        item(&page, "Rename").icon(IconName::Edit),
                        item(&page, "Download").icon(IconName::Download),
                    ]),
            );
        let area = div()
            .id("area")
            .relative()
            .track_focus(&self.area)
            .menu_context(&self.area_menu)
            .flex()
            .items_center()
            .justify_center()
            .h(px(140.0))
            .border_1()
            .border_dashed()
            .border_color(colors.line_strong)
            .text_color(colors.ink_muted)
            .child(
                Menu::new("area-menu")
                    .label("Area actions")
                    .handle(&self.area_menu)
                    .items(context_items(&page)),
            )
            .child("Right-click here")
            .when(ring(&self.area), |area| {
                area.child(div().absolute().inset_0().border_2().border_color(colors.focus))
            });
        let invoice = div()
            .id("row")
            .relative()
            .track_focus(&self.row)
            .menu_context(&self.row_menu)
            .flex()
            .items_center()
            .gap(tokens::SPACE_4)
            .h(px(40.0))
            .px(tokens::SPACE_3)
            .border_1()
            .border_color(colors.line)
            .child(
                Menu::new("row-menu")
                    .label("Invoice actions")
                    .handle(&self.row_menu)
                    .items(context_items(&page)),
            )
            .child(div().w(px(80.0)).child("INV-0042"))
            .child(div().flex_1().text_color(colors.ink_muted).child("Acme Inc"))
            .child(div().child("R$ 1,200.00"))
            .when(ring(&self.row), |row| {
                row.child(div().absolute().inset_0().border_2().border_color(colors.focus))
            });

        column()
            .gap(tokens::SPACE_4)
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, _, cx| {
                if let Some(label) = pressed(&BINDINGS, &event.keystroke, cx) {
                    page.status = format!("Ran: {label}").into();
                    page.actions_open = false;
                    cx.notify();
                    cx.stop_propagation();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(
                row()
                    .items_start()
                    .gap(tokens::SPACE_4)
                    .child(buttons)
                    .child(column().flex_1().child(area).child(invoice)),
            )
    }
}

fn specimen_items() -> [MenuItem; 4] {
    [
        MenuItem::new("Edit").shortcut("E"),
        MenuItem::new("Duplicate").shortcut("D"),
        MenuItem::separator(),
        MenuItem::new("Delete").tone(ActionTone::Danger),
    ]
}

fn actions_button(id: impl Into<ElementId>) -> Button {
    Button::new(id, "Actions").trailing_icon(IconName::ArrowDropDown)
}

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["primary", "secondary", "ghost"], &["neutral", "danger"], cx, |row, column| {
                let id = row * 3 + column;

                Menu::new(("variant", id))
                    .trigger(
                        actions_button(("variant-button", id))
                            .variant(variant(column))
                            .tone(tone(row)),
                    )
                    .label("Actions")
                    .items(specimen_items())
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["label", "icon"], cx, |row, column| {
                let id = row * 3 + column;
                let menu = Menu::new(("size", id)).items(specimen_items());

                if row == 0 {
                    menu.trigger(actions_button(("size-button", id)).size(size(column)))
                        .label("Actions")
                } else {
                    let button =
                        IconButton::new(("size-icon", id), "More actions", IconName::MoreVert);

                    menu.trigger(button.size(size(column))).label("More actions")
                }
                .into_any_element()
            })
        },
        cx,
    )
}

fn items(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            let menu = |id: &'static str, button: &'static str, label: &'static str| {
                Menu::new(id)
                    .trigger(Button::new(button, label).trailing_icon(IconName::ArrowDropDown))
                    .label(label)
            };

            row()
                .items_start()
                .child(menu("icons", "icons-button", "Icons and shortcuts").items([
                    MenuItem::new("Open").icon(IconName::Folder),
                    MenuItem::new("Rename").icon(IconName::Edit).shortcut("F2"),
                    MenuItem::new("Download").icon(IconName::Download),
                ]))
                .child(menu("labels", "labels-button", "Labels, disabled and danger").items([
                    MenuItem::label("Selection"),
                    MenuItem::new("Copy"),
                    MenuItem::new("Paste").disabled(true),
                    MenuItem::separator(),
                    MenuItem::new("Delete").tone(ActionTone::Danger),
                ]))
        },
        cx,
    )
}
