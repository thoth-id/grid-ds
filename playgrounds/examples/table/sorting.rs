use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{Table, TableAlign, TableColumn, TableSort};

struct Invoice {
    client: &'static str,
    total: f64,
}

struct Sorting {
    sort: Option<TableSort>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sorting { sort: None }).into()
}

impl Render for Sorting {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let invoices = vec![
            Invoice {
                client: "North Studio",
                total: 860.0,
            },
            Invoice {
                client: "Acme Inc",
                total: 1240.0,
            },
            Invoice {
                client: "Green House",
                total: 2315.5,
            },
        ];

        Table::new("sorting")
            .caption("Invoices")
            .rows(invoices)
            .sort(self.sort.clone())
            .on_sort_change(move |sort, _, cx| {
                view.update(cx, |sorting, cx| {
                    sorting.sort = sort.cloned();
                    cx.notify();
                })
            })
            .columns([
                TableColumn::new("client", "Client")
                    .sortable(|invoice: &Invoice| invoice.client)
                    .cell(|invoice: &Invoice, _, _| invoice.client),
                TableColumn::new("total", "Total")
                    .align(TableAlign::Right)
                    .numeric(true)
                    .sortable(|invoice: &Invoice| invoice.total)
                    .cell(|invoice: &Invoice, _, _| format!("R$ {:.2}", invoice.total)),
            ])
    }
}
