use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{Kanban, KanbanColumn, tokens};

#[derive(Clone)]
struct Card {
    id: &'static str,
    title: &'static str,
}

struct MoveCards {
    columns: Vec<KanbanColumn<Card>>,
    last: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let card = |id, title| Card { id, title };
    let columns = vec![
        KanbanColumn::new("todo", "To do").items([
            card("pricing", "Update the pricing page"),
            card("changelog", "Write the changelog"),
        ]),
        KanbanColumn::new("doing", "In progress").items([card("invoices", "Migrate invoices")]),
        KanbanColumn::new("done", "Done"),
    ];

    cx.new(|_| MoveCards {
        columns,
        last: "nothing".into(),
    })
    .into()
}

impl Render for MoveCards {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let board = Kanban::new("moves", |card: &Card| card.id.into())
            .columns(self.columns.clone())
            .card_label(|card| card.title.into())
            .render_card(|card, _, _| div().child(card.title).into_any_element())
            .on_columns_change(move |columns, moved, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    view.last = format!("{} to {}", moved.item_id, moved.to.column).into();
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .child(board)
            .child(format!("Last move: {}", self.last))
    }
}
