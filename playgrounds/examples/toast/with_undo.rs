use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Button, Toast, tokens};
use std::cell::Cell;
use std::rc::Rc;

struct Inbox {
    status: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Inbox {
        status: "report.pdf is in the inbox.",
    })
    .into()
}

impl Inbox {
    fn archive(&mut self, cx: &mut Context<Self>) {
        let inbox = cx.weak_entity();
        let is_undone = Rc::new(Cell::new(false));
        let undo = is_undone.clone();
        let toast = Toast::new("File archived")
            .action("Undo", move |_, _| undo.set(true))
            .on_close(move |cx| {
                inbox
                    .update(cx, |inbox, cx| {
                        inbox.status = if is_undone.get() {
                            "report.pdf is in the inbox."
                        } else {
                            "report.pdf was archived."
                        };
                        cx.notify();
                    })
                    .ok();
            });

        self.status = "report.pdf is about to be archived.";
        cx.notify();
        // A toast that this one pushes out runs its on_close at once, which cannot update the
        // inbox while this update is running.
        cx.defer(|cx| {
            Toast::show(cx, toast);
        });
    }
}

impl Render for Inbox {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(
                Button::new("archive", "Archive")
                    .on_click(cx.listener(|inbox, _, _, cx| inbox.archive(cx))),
            )
            .child(self.status)
    }
}
