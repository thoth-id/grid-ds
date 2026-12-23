use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ActionTone, Button, Confirm, ConfirmOptions, tokens};

struct Files {
    status: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Files {
        status: "report.pdf is in the project.",
    })
    .into()
}

impl Files {
    fn remove(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let options = ConfirmOptions::new("Delete file?", "report.pdf cannot be restored.")
            .action_label("Delete file")
            .destructive(true);
        let answer = Confirm::ask(options, window, cx);

        cx.spawn(async move |files, cx| {
            let is_confirmed = answer.await;

            files
                .update(cx, |files, cx| {
                    files.status = if is_confirmed {
                        "report.pdf was deleted."
                    } else {
                        "report.pdf was kept."
                    };
                    cx.notify();
                })
                .ok();
        })
        .detach();
    }

    fn explain(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let options =
            ConfirmOptions::new("Export started", "You will get an email when it is ready.");
        let closed = Confirm::alert(options, window, cx);

        cx.spawn(async move |files, cx| {
            closed.await;
            files
                .update(cx, |files, cx| {
                    files.status = "The export is running.";
                    cx.notify();
                })
                .ok();
        })
        .detach();
    }
}

impl Render for Files {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(
                div()
                    .flex()
                    .gap(tokens::SPACE_3)
                    .child(
                        Button::new("delete", "Delete file")
                            .tone(ActionTone::Danger)
                            .on_click(cx.listener(|files, _, window, cx| files.remove(window, cx))),
                    )
                    .child(
                        Button::new("export", "Export")
                            .on_click(cx.listener(|files, _, window, cx| files.explain(window, cx))),
                    ),
            )
            .child(self.status)
    }
}
