use super::{caption, row, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Avatar, Badge, Button, ButtonVariant, IconName, Kanban, KanbanColumn, Size, Tone, tokens,
};

#[derive(Clone)]
struct Card {
    id: String,
    title: String,
    code: String,
    tag: &'static str,
    who: &'static str,
}

fn card(id: &str, title: &'static str, code: &'static str, tag: &'static str, who: &'static str) -> Card {
    Card {
        id: id.to_string(),
        title: title.to_string(),
        code: code.to_string(),
        tag,
        who,
    }
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

const TITLES: [&str; 3] = [
    "Update the pricing page",
    "Write the 3.2 changelog",
    "Rotate the staging API keys",
];

fn columns(limit: Option<usize>, count: usize) -> Vec<KanbanColumn<Card>> {
    let items = TITLES
        .iter()
        .take(count)
        .enumerate()
        .map(|(index, title)| card(&format!("t{index}"), title, "", "", ""));
    let todo = KanbanColumn::new("todo", "To do").items(items);

    vec![
        match limit {
            Some(limit) => todo.limit(limit),
            None => todo,
        },
        KanbanColumn::new("done", "Done").items([card("d1", "Release checklist for 3.1", "", "", "")]),
    ]
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let line = cx.theme().colors.line;
            let block = |text: &'static str, id: &'static str, columns: Vec<KanbanColumn<Card>>, handle: bool, disabled: bool| {
                div().child(caption(text, cx)).child(
                    div().w(px(520.0)).h(px(230.0)).overflow_hidden().border_1().border_color(line).child(
                        Kanban::new(id, |card: &Card| card.id.clone().into())
                            .columns(columns)
                            .handle(handle)
                            .disabled(disabled)
                            .render_card(|card, _, _| div().child(card.title.clone()).into_any_element()),
                    ),
                )
            };

            row().items_start().gap(tokens::SPACE_3).children([
                block("Default", "default", columns(None, 2), false, false),
                block("Drag handle", "handle", columns(None, 2), true, false),
                block("Limit reached", "reached", columns(Some(2), 2), false, false),
                block("Over the limit", "over", columns(Some(2), 3), false, false),
                block("Empty column", "empty", columns(None, 0), false, false),
                block("Disabled", "disabled", columns(None, 2), false, true),
            ])
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        columns: vec![
            KanbanColumn::new("todo", "To do").items([
                card("c1", "Update the pricing page", "REL-141", "Web", "Marina Costa"),
                card("c2", "Write the 3.2 changelog", "REL-143", "Docs", "Rafael Lima"),
                card("c3", "Rotate the staging API keys", "REL-147", "Ops", "Beatriz Souza"),
            ]),
            KanbanColumn::new("doing", "In progress").limit(3).items([
                card("c4", "Migrate invoices to the new schema", "REL-132", "API", "Lucas Almeida"),
                card("c5", "Fix the export timeout on large reports", "REL-136", "API", "Marina Costa"),
                card("c6", "Dark theme for the settings screens", "REL-138", "Web", "Rafael Lima"),
                card("c7", "Add Pix as a payment method", "REL-139", "Payments", "Beatriz Souza"),
            ]),
            KanbanColumn::new("review", "Review").items([card(
                "c8",
                "Retry failed webhooks with backoff",
                "REL-129",
                "API",
                "Lucas Almeida",
            )]),
            KanbanColumn::new("done", "Done").items([card(
                "c9",
                "Release checklist for 3.1",
                "REL-120",
                "Docs",
                "Marina Costa",
            )]),
        ],
        next: 10,
    })
    .into()
}

struct Page {
    columns: Vec<KanbanColumn<Card>>,
    next: usize,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (page, adder) = (cx.entity(), cx.entity());
        let muted = cx.theme().colors.ink_muted;

        div().child(
            Kanban::new("board", |card: &Card| card.id.clone().into())
                .columns(self.columns.clone())
                .card_label(|card| card.title.clone().into())
                .on_columns_change(move |columns, _, _, cx| {
                    page.update(cx, |page, cx| {
                        page.columns = columns;
                        cx.notify();
                    })
                })
                .render_card(move |card, _, _| {
                    div()
                        .flex()
                        .flex_col()
                        .gap(tokens::SPACE_2)
                        .child(card.title.clone())
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .justify_between()
                                .gap(tokens::SPACE_2)
                                .child(
                                    div()
                                        .flex()
                                        .items_center()
                                        .gap(tokens::SPACE_2)
                                        .child(
                                            div()
                                                .font_family(tokens::FONT_MONO)
                                                .text_size(px(12.0))
                                                .text_color(muted)
                                                .child(card.code.clone()),
                                        )
                                        .child(Badge::new(card.tag).tone(Tone::Neutral)),
                                )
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
                            adder.update(cx, |page, cx| {
                                let number = page.next;

                                page.next += 1;

                                if let Some(column) =
                                    page.columns.iter_mut().find(|column| column.id == id)
                                {
                                    column.items.push(Card {
                                        id: format!("n{number}"),
                                        title: format!("New card {number}"),
                                        code: format!("REL-{}", 150 + number),
                                        tag: "Web",
                                        who: "Rafael Lima",
                                    });
                                }

                                cx.notify();
                            })
                        })
                        .into_any_element()
                }),
        )
    }
}
