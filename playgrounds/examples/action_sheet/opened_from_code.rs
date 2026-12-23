use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ActionSheet, Button, IconName, OpenHandle, SheetAction};

struct Share {
    sheet: OpenHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let sheet = OpenHandle::new(cx);

    cx.new(|_| Share { sheet }).into()
}

impl Render for Share {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let sheet = self.sheet.clone();

        div()
            .child(
                Button::new("share", "Share")
                    .icon(IconName::Share)
                    .on_click(move |_, window, cx| sheet.open(window, cx)),
            )
            .child(
                ActionSheet::new("share-sheet", "Share report")
                    .handle(&self.sheet)
                    .actions([
                        SheetAction::new("Copy link").icon(IconName::ContentCopy),
                        SheetAction::new("Send by email").icon(IconName::Mail),
                    ]),
            )
    }
}
