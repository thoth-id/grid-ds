use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Kanban, KanbanColumn};

#[derive(Clone)]
struct Card {
    id: &'static str,
    title: &'static str,
}

struct ALimitPerColumn {
    columns: Vec<KanbanColumn<Card>>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let card = |id, title| Card { id, title };
    let columns = vec![
        KanbanColumn::new("doing", "In progress").limit(2).items([
            card("invoices", "Migrate invoices"),
            card("export", "Fix the export timeout"),
            card("pix", "Add Pix as a payment method"),
        ]),
        KanbanColumn::new("review", "Review")
            .limit(2)
            .items([card("webhooks", "Retry failed webhooks")]),
    ];

    cx.new(|_| ALimitPerColumn { columns }).into()
}

impl Render for ALimitPerColumn {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let board = Kanban::new("limits", |card: &Card| card.id.into())
            .columns(self.columns.clone())
            .card_label(|card| card.title.into())
            .render_card(|card, _, _| div().child(card.title).into_any_element())
            .on_columns_change(move |columns, _, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    cx.notify();
                })
            });

        div().w_full().child(board)
    }
}
