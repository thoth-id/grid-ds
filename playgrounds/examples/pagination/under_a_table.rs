use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Pagination, Table, TableAlign, TableColumn, tokens};

const INVOICES: [(&str, &str, &str); 6] = [
    ("0042", "Acme Inc", "R$ 1,240.00"),
    ("0043", "North Studio", "R$ 860.00"),
    ("0044", "Green House", "R$ 2,315.50"),
    ("0045", "Pixel & Co", "R$ 410.00"),
    ("0046", "Sun Books", "R$ 975.00"),
    ("0047", "Lima Market", "R$ 1,580.00"),
];

const PAGE_SIZE: usize = 2;

struct Invoice {
    client: &'static str,
    id: &'static str,
    total: &'static str,
}

struct UnderATable {
    page: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| UnderATable { page: 1 }).into()
}

impl Render for UnderATable {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let rows: Vec<Invoice> = INVOICES
            .into_iter()
            .skip((self.page - 1) * PAGE_SIZE)
            .take(PAGE_SIZE)
            .map(|(id, client, total)| Invoice { client, id, total })
            .collect();
        let table = Table::new("paged-invoices")
            .caption("Invoices")
            .rows(rows)
            .columns([
                TableColumn::new("id", "Invoice").cell(|invoice: &Invoice, _, _| invoice.id),
                TableColumn::new("client", "Client")
                    .cell(|invoice: &Invoice, _, _| invoice.client),
                TableColumn::new("total", "Total")
                    .align(TableAlign::Right)
                    .numeric(true)
                    .cell(|invoice: &Invoice, _, _| invoice.total),
            ]);
        let pages = Pagination::new("invoice-pages")
            .page(self.page)
            .page_count(INVOICES.len() / PAGE_SIZE)
            .on_page_change(move |page, _, cx| {
                view.update(cx, |list, cx| {
                    list.page = page;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(table)
            .child(div().flex().justify_end().child(pages))
    }
}
