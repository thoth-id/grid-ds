use super::example_shortcuts::{INVOICES, KEYBOARD_SHORTCUTS};
use super::schedule_support::status_line;
use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{ActiveTheme, Button, KeyboardShortcuts, OpenHandle, ShortcutsExt, tokens};

pub const TABS: &[super::Tab] = &[];

const HINT: &str = "Press G then D or P, or N, with the dialog closed.";
const NOTE: &str = "Click the invoices, then press N, J or K: they work only there. The list in the dialog follows the focus.";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    let dialog = OpenHandle::new(cx);

    cx.new(|cx| Page {
        dialog,
        focus: cx.focus_handle(),
        invoices: cx.focus_handle(),
        invoice_list: vec!["INV-001".into(), "INV-002".into()],
        current: 0,
        shown: false,
        status: HINT.into(),
    })
    .into()
}

struct Page {
    dialog: OpenHandle,
    focus: FocusHandle,
    invoices: FocusHandle,
    invoice_list: Vec<SharedString>,
    current: usize,
    /// Whether the dialog was opened for the first picture.
    shown: bool,
    status: SharedString,
}

impl Render for Page {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // The page takes focus when nothing has it. Its shortcuts come from the catalog in
        // `example_shortcuts.rs`, and the dialog without `groups` lists the ones that work here.
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        } else if !self.shown {
            // Open once the page has focus, so the list shows what works there.
            self.shown = true;
            self.dialog.open(window, cx);
        }

        let page = cx.entity();
        let shortcut = |label: &'static str| {
            let page = page.clone();

            move |_: &mut Window, cx: &mut App| {
                page.update(cx, |page, cx| {
                    page.status = format!("Ran: {label}").into();
                    cx.notify();
                })
            }
        };

        column()
            .key_context(KEYBOARD_SHORTCUTS)
            .track_focus(&self.focus)
            .on_shortcut("shortcuts.dashboard", shortcut("Dashboard"))
            .on_shortcut("shortcuts.projects", shortcut("Projects"))
            .on_shortcut("shortcuts.new", shortcut("New project"))
            .child(
                row()
                    .child(Button::new("show", "Show keyboard shortcuts").on_click({
                        let dialog = self.dialog.clone();

                        move |_, window, cx| dialog.open(window, cx)
                    }))
                    .child(div().text_color(cx.theme().colors.ink_muted).child("or press ?")),
            )
            .child(status_line(&self.status, cx))
            .child(self.invoices(window, cx))
            .child(status_line(&NOTE.into(), cx))
            .child(KeyboardShortcuts::new("shortcuts").handle(&self.dialog))
    }
}

impl Page {
    /// A list that owns its keys: they work only while focus is inside it.
    fn invoices(&self, window: &Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = &cx.theme().colors;
        let focused = self.invoices.contains_focused(window, cx);
        let page = cx.entity();

        div()
            .id("invoices")
            .key_context(INVOICES)
            .track_focus(&self.invoices)
            .relative()
            .max_w(px(346.0))
            .px(tokens::SPACE_3)
            .py(tokens::SPACE_2)
            .border_1()
            .border_color(colors.line)
            .on_shortcut("invoices.new", {
                let page = page.clone();

                move |_, cx| {
                    page.update(cx, |page, cx| {
                        let name = format!("INV-{:03}", page.invoice_list.len() + 1);

                        page.invoice_list.push(name.into());
                        page.status = "Ran: New invoice".into();
                        cx.notify();
                    })
                }
            })
            .on_shortcut("invoices.next", {
                let page = page.clone();

                move |_, cx| {
                    page.update(cx, |page, cx| {
                        page.current = (page.current + 1).min(page.invoice_list.len() - 1);
                        cx.notify();
                    })
                }
            })
            .on_shortcut("invoices.prev", move |_, cx| {
                page.update(cx, |page, cx| {
                    page.current = page.current.saturating_sub(1);
                    cx.notify();
                })
            })
            .child(div().font_weight(FontWeight::SEMIBOLD).child("Invoices"))
            .children(self.invoice_list.iter().enumerate().map(|(index, name)| {
                div()
                    .px(tokens::SPACE_2)
                    .py(tokens::SPACE_1)
                    .border_1()
                    .border_color(if index == self.current { colors.ink } else { gpui::transparent_black() })
                    .child(name.clone())
            }))
            .when(focused, |list| {
                list.child(div().absolute().inset_0().border_2().border_color(colors.focus))
            })
    }
}
