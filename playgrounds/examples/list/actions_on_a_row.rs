use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    ActionTone, ButtonVariant, IconButton, IconName, List, ListActions, ListRow, Size, tokens,
};

struct ActionsOnARow {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ActionsOnARow { last: "nothing" }).into()
}

impl Render for ActionsOnARow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let run = |action: &'static str| {
            let view = view.clone();

            move |_: &gpui::ClickEvent, _: &mut Window, cx: &mut App| {
                view.update(cx, |page, cx| {
                    page.last = action;
                    cx.notify();
                })
            }
        };
        let actions = ListActions::new()
            .child(
                IconButton::new("edit", "Edit saved notes", IconName::Edit)
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .on_click(run("Edit")),
            )
            .child(
                IconButton::new("delete", "Delete saved notes", IconName::Delete)
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .tone(ActionTone::Danger)
                    .on_click(run("Delete")),
            );
        let row = ListRow::new("saved", "Saved notes")
            .description("12 notes, last edited yesterday")
            .icon(IconName::Description)
            .on_click(run("Open"))
            .child(actions);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(List::new("notes").label("Notes").child(row))
            .child(format!("Last action: {}", self.last))
    }
}
