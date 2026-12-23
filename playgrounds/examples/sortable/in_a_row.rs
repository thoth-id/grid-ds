use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Sortable, SortableLayout};

#[derive(Clone)]
struct Column {
    id: &'static str,
    label: &'static str,
}

struct InARow {
    columns: Vec<Column>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let columns = [
        ("invoice", "Invoice"),
        ("client", "Client"),
        ("due", "Due date"),
        ("total", "Total"),
    ]
    .map(|(id, label)| Column { id, label })
    .to_vec();

    cx.new(|_| InARow { columns }).into()
}

impl Render for InARow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Sortable::new("columns", |column: &Column| column.id.into())
            .label("Column order")
            .layout(SortableLayout::Horizontal)
            .items(self.columns.clone())
            .item_label(|column| column.label.into())
            .render_item(|column, _, _| div().child(column.label).into_any_element())
            .on_items_change(move |columns, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    cx.notify();
                })
            })
    }
}
