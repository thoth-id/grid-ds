use super::column;
use super::menu_shortcuts::{Shortcut, pressed};
use super::schedule_support::status_line;
use gpui::{
    AnyView, App, AppContext, Context, Entity, FocusHandle, IntoElement, KeyDownEvent, Render, SharedString, Window, div, point, prelude::*, px,
};
use grid_gpui::{ActionTone, ActiveTheme, ContextMenu, MenuItem, keyboard_focus};

const RENAME: Shortcut = Shortcut::plain("f2");
const BINDINGS: [(Shortcut, &str); 1] = [(RENAME, "Rename")];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        focus: cx.focus_handle(),
        area: cx.focus_handle().tab_stop(true),
        generation: 0,
        status: "Right-click the box, or focus it and press Shift+F10.".into(),
    })
    .into()
}

struct Page {
    focus: FocusHandle,
    area: FocusHandle,
    // A new id gives the menu fresh state, which closes it; it has no open handle.
    generation: usize,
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

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and runs the item of
        // a pressed shortcut, also while the menu has the focus.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

        let colors = cx.theme().colors.clone();
        let page = cx.entity();
        let hint = RENAME.hint(cx);

        column()
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, window, cx| {
                if let Some(label) = pressed(&BINDINGS, &event.keystroke, cx) {
                    page.status = format!("Ran: {label}").into();
                    page.generation += 1;
                    page.focus.focus(window, cx);
                    cx.notify();
                    cx.stop_propagation();
                }
            }))
            .child(status_line(&self.status, cx))
            .child(
                ContextMenu::new(("area", self.generation))
                    .when(self.generation == 0, |menu| menu.default_position(point(px(140.0), px(36.0))))
                    .items([
                        item(&page, "Open"),
                        item(&page, "Rename").shortcut(hint),
                        MenuItem::separator(),
                        item(&page, "Delete").tone(ActionTone::Danger),
                    ])
                    .child(
                        div()
                            .relative()
                            .track_focus(&self.area)
                            .flex()
                            .items_center()
                            .justify_center()
                            // The React preview sets 190 as content height, inside its 1px borders.
                            .h(px(192.0))
                            .border_1()
                            .border_dashed()
                            .border_color(colors.line_strong)
                            .text_color(colors.ink_muted)
                            .child("Right-click here")
                            .when(self.area.is_focused(window) && keyboard_focus(window, cx), |area| {
                                area.child(div().absolute().inset_0().border_2().border_color(colors.focus))
                            }),
                    ),
            )
    }
}
