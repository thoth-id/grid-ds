use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Kanban, KanbanColumn};

type Card = (&'static str, &'static str);

/// The id, title and cards of each column.
const COLUMNS: [(&str, &str, &[Card]); 2] = [
    (
        "todo",
        "To do",
        &[
            ("pricing", "Update the pricing page"),
            ("changelog", "Write the changelog"),
        ],
    ),
    (
        "doing",
        "In progress",
        &[
            ("invoices", "Migrate invoices"),
            ("export", "Fix the export timeout"),
        ],
    ),
];

const LIMITS: &[(&str, Option<usize>)] = &[("none", None), ("1", Some(1)), ("2", Some(2))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    handle: bool,
    limit: Option<usize>,
}

const INITIAL: Values = Values {
    disabled: false,
    handle: false,
    limit: None,
};

struct Playground {
    columns: Vec<KanbanColumn<Card>>,
    values: Values,
}

fn columns() -> Vec<KanbanColumn<Card>> {
    COLUMNS
        .iter()
        .map(|(id, title, cards)| KanbanColumn::new(*id, *title).items(cards.iter().copied()))
        .collect()
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        columns: columns(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a board with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let columns: String = COLUMNS
        .iter()
        .map(|(id, title, cards)| {
            let mut column = format!("\n        KanbanColumn::new({id:?}, {title:?})");
            let limit = values.limit.filter(|_| *id == "doing");

            if let Some(limit) = limit {
                column.push_str(&format!("\n            .limit({limit})"));
            }

            let cards: String = cards
                .iter()
                .map(|(id, title)| format!("\n                ({id:?}, {title:?}),"))
                .collect();

            column.push_str(&format!("\n            .items([{cards}\n            ])"));
            column.push(',');
            column
        })
        .collect();
    let mut calls = format!("\n    .columns([{columns}\n    ])");

    if values.handle {
        calls.push_str("\n    .handle(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    calls.push_str("\n    .card_label(|card| card.1.into())");
    calls.push_str("\n    .render_card(|card, _, _| div().child(card.1).into_any_element())");
    calls.push_str(
        "\n    .on_columns_change(|columns, _, _, cx| {\n        // Keep `columns` as the board.\n    })",
    );

    format!(
        "use gpui::{{div, prelude::*}};\n{}\n\ntype Card = (&'static str, &'static str);\n\n\
         Kanban::new(\"board\", |card: &Card| card.0.into()){calls}",
        playground::use_grid(&["Kanban", "KanbanColumn"])
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let mut shown = self.columns.clone();

        for column in &mut shown {
            column.limit = values.limit.filter(|_| column.id == "doing");
        }

        let board = Kanban::new("playground-kanban", |card: &Card| card.0.into())
            .columns(shown)
            .handle(values.handle)
            .disabled(values.disabled)
            .card_label(|card| card.1.into())
            .render_card(|card, _, _| div().child(card.1).into_any_element())
            .on_columns_change(move |columns, _, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    cx.notify();
                })
            });
        let props = vec![
            playground::segmented(
                "limit",
                LIMITS,
                values.limit,
                |view: &mut Self, value| view.values.limit = value,
                cx,
            ),
            playground::switch(
                "handle",
                values.handle,
                false,
                |view: &mut Self, value| view.values.handle = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];

        playground::frame(
            "kanban-playground",
            div().w_full().child(board),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.columns = columns();
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with(
            "use gpui::{div, prelude::*};\nuse grid_gpui::{Kanban, KanbanColumn};"
        ));
        assert!(!code.contains(".handle("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".limit("));
    }

    #[test]
    fn only_the_column_in_progress_has_the_limit() {
        let code = code(&Values {
            limit: Some(1),
            ..INITIAL
        });

        assert_eq!(code.matches(".limit(1)").count(), 1);
    }
}
