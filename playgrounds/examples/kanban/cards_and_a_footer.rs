use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    Avatar, Badge, Button, ButtonVariant, IconName, Kanban, KanbanColumn, Size, tokens,
};

#[derive(Clone)]
struct Card {
    id: String,
    title: &'static str,
    tag: &'static str,
    who: &'static str,
}

struct CardsAndAFooter {
    columns: Vec<KanbanColumn<Card>>,
}

fn card(id: impl Into<String>, title: &'static str, tag: &'static str, who: &'static str) -> Card {
    Card {
        id: id.into(),
        title,
        tag,
        who,
    }
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let columns = vec![
        KanbanColumn::new("todo", "To do").items([card(
            "keys",
            "Rotate the API keys",
            "Ops",
            "Beatriz Souza",
        )]),
        KanbanColumn::new("review", "Review").items([card(
            "hooks",
            "Retry webhooks",
            "API",
            "Lucas Almeida",
        )]),
    ];

    cx.new(|_| CardsAndAFooter { columns }).into()
}

impl Render for CardsAndAFooter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (view, adder) = (cx.entity(), cx.entity());
        let board = Kanban::new("cards", |card: &Card| card.id.clone().into())
            .columns(self.columns.clone())
            .card_label(|card| card.title.into())
            .render_card(|card, _, _| {
                div()
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_2)
                    .child(card.title)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .justify_between()
                            .child(Badge::new(card.tag))
                            .child(Avatar::new().name(card.who).size(Size::Sm)),
                    )
                    .into_any_element()
            })
            .footer(move |column, _, _| {
                let (adder, id) = (adder.clone(), column.id.clone());

                Button::new(format!("add-{id}"), "Add card")
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .icon(IconName::Add)
                    .on_click(move |_, _, cx| {
                        adder.update(cx, |view, cx| {
                            let count: usize = view.columns.iter().map(|c| c.items.len()).sum();

                            if let Some(column) = view.columns.iter_mut().find(|c| c.id == id) {
                                let id = format!("new-{count}");
                                let new = card(id, "New card", "Web", "Rafael Lima");

                                column.items.push(new);
                                cx.notify();
                            }
                        })
                    })
                    .into_any_element()
            })
            .on_columns_change(move |columns, _, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    cx.notify();
                })
            });

        div().w_full().child(board)
    }
}
