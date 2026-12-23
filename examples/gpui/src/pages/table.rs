use super::{captioned, row, still};
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Badge, Button, IconName, SortDir, Table, TableAlign, TableColumn, TableEmpty,
    TableFilter, TableSort, TableToolbar, Tone,
};
use std::rc::Rc;

const CLIENTS: [&str; 8] = [
    "Acme Inc",
    "North Studio",
    "Green House",
    "Pixel & Co",
    "Aurora Cafe",
    "Sun Books",
    "Blue Workshop",
    "Lima Market",
];
const STATUS: [(&str, Tone); 4] = [
    ("Paid", Tone::Success),
    ("Due in 3 days", Tone::Warning),
    ("Overdue", Tone::Danger),
    ("Draft", Tone::Neutral),
];

struct Invoice {
    id: String,
    client: &'static str,
    status: &'static str,
    tone: Tone,
    amount: f64,
}

struct Order {
    id: String,
    client: &'static str,
    date: String,
    cents: i64,
}

fn money(value: f64) -> String {
    let whole = value.trunc() as i64;
    let cents = ((value - value.trunc()) * 100.0).round() as i64;
    let digits = whole.to_string();
    let mut grouped = String::new();

    for (index, digit) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index) % 3 == 0 {
            grouped.push(',');
        }

        grouped.push(digit);
    }

    format!("R$ {grouped}.{cents:02}")
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Columns", view: columns_tab },
    super::Tab { label: "States", view: states_tab },
];

const TOTALS: [f64; 8] = [1240.0, 860.0, 2315.5, 410.0, 3890.0, 975.9, 1520.0, 640.0];

fn invoices(count: usize) -> Rc<[Invoice]> {
    (0..count)
        .map(|index| Invoice {
            id: format!("{:04}", 42 + index),
            client: CLIENTS[index],
            status: STATUS[index % 4].0,
            tone: STATUS[index % 4].1,
            amount: TOTALS[index],
        })
        .collect::<Vec<_>>()
        .into()
}

fn table_columns() -> Vec<TableColumn<Invoice>> {
    vec![
        TableColumn::new("id", "Invoice")
            .width(px(100.0))
            .cell(|invoice: &Invoice, _, _| invoice.id.clone()),
        TableColumn::new("client", "Client")
            .sortable(|invoice: &Invoice| invoice.client)
            .cell(|invoice: &Invoice, _, _| invoice.client),
        TableColumn::new("status", "Status")
            .width(px(150.0))
            .cell(|invoice: &Invoice, _, _| Badge::new(invoice.status).tone(invoice.tone).dot(true)),
        TableColumn::new("total", "Total")
            .align(TableAlign::Right)
            .numeric(true)
            .sortable(|invoice: &Invoice| invoice.amount)
            .cell(|invoice: &Invoice, _, _| money(invoice.amount)),
    ]
}

fn specimen(id: &'static str, caption: &'static str, rows: Rc<[Invoice]>) -> Table<Invoice> {
    Table::new(id)
        .caption(caption)
        .rows(rows)
        .row_id(|invoice: &Invoice| invoice.id.clone().into())
        .columns(table_columns())
}

fn framed(table: Table<Invoice>) -> AnyElement {
    div().w(px(600.0)).child(table).into_any_element()
}

fn sorted(key: &'static str, dir: SortDir) -> Option<TableSort> {
    Some(TableSort { key: key.into(), dir })
}

fn columns_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(captioned(
                    "Left and right aligned",
                    cx,
                    [framed(specimen("plain", "Left and right aligned", invoices(4)))],
                ))
                .child(captioned(
                    "Sorted by client, ascending",
                    cx,
                    [framed(
                        specimen("by-client", "Sorted by client, ascending", invoices(4))
                            .sort(sorted("client", SortDir::Asc)),
                    )],
                ))
                .child(captioned(
                    "Sorted by total, descending",
                    cx,
                    [framed(
                        specimen("by-total", "Sorted by total, descending", invoices(4))
                            .sort(sorted("total", SortDir::Desc)),
                    )],
                ))
        },
        cx,
    )
}

fn states_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let chosen = ["0043", "0044"];
            let toolbar = TableToolbar::new("tools")
                .search_placeholder("Search clients")
                .filters([
                    TableFilter::new("Paid", "Paid"),
                    TableFilter::new("Overdue", "Overdue"),
                    TableFilter::new("Draft", "Draft"),
                ])
                .bulk_actions(Button::new("export", "Export").icon(IconName::Download));

            row()
                .child(captioned(
                    "Selectable, two rows selected",
                    cx,
                    [framed(
                        specimen("selectable", "Selectable, two rows selected", invoices(4))
                            .selectable(true)
                            .selected(chosen),
                    )],
                ))
                .child(captioned(
                    "Toolbar with search, filters and bulk actions",
                    cx,
                    [framed(
                        specimen("toolbar", "Toolbar with search, filters and bulk actions", invoices(4))
                            .selectable(true)
                            .selected(chosen)
                            .toolbar(toolbar),
                    )],
                ))
                .child(captioned(
                    "Empty",
                    cx,
                    [framed(
                        specimen("empty", "Empty", invoices(0))
                            .child(TableEmpty::new().child("No invoice matches the filters")),
                    )],
                ))
                .child(captioned(
                    "Sticky header, 8 rows in 160 px",
                    cx,
                    [framed(
                        specimen("sticky", "Sticky header, 8 rows in 160 px", invoices(8))
                            .sticky_header(true)
                            .max_height(px(160.0)),
                    )],
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    let amounts = [1240.0, 860.0, 2315.5, 410.0, 3890.0, 975.9];
    let invoices = (0..6)
        .map(|index| Invoice {
            id: format!("{:04}", 42 + index),
            client: CLIENTS[index],
            status: STATUS[index % 4].0,
            tone: STATUS[index % 4].1,
            amount: amounts[index],
        })
        .collect::<Vec<_>>();
    let orders = (0..10_000)
        .map(|index| Order {
            id: format!("PED-{}", 10_000 + index),
            client: CLIENTS[index % CLIENTS.len()],
            date: format!("2026-{:02}-{:02}", 1 + index % 12, 1 + index % 28),
            cents: 5000 + (index as i64 * 7919) % 480_000,
        })
        .collect::<Vec<_>>();

    cx.new(|_| Page {
        filter: Vec::new(),
        invoices: invoices.into(),
        order_selected: Vec::new(),
        order_sort: None,
        orders: orders.into(),
        query: String::new(),
        selected: vec!["0043".into(), "0044".into()],
        sort: Some(TableSort {
            key: "client".into(),
            dir: SortDir::Asc,
        }),
    })
    .into()
}

struct Page {
    filter: Vec<SharedString>,
    invoices: Rc<[Invoice]>,
    order_selected: Vec<SharedString>,
    order_sort: Option<TableSort>,
    orders: Rc<[Order]>,
    query: String,
    selected: Vec<SharedString>,
    sort: Option<TableSort>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let colors = cx.theme().colors.clone();
        let query = self.query.to_lowercase();
        let shown: Vec<Invoice> = self
            .invoices
            .iter()
            .filter(|invoice| {
                (query.is_empty() || invoice.client.to_lowercase().contains(&query))
                    && (self.filter.is_empty()
                        || self.filter.iter().any(|status| status.as_ref() == invoice.status))
            })
            .map(|invoice| Invoice {
                id: invoice.id.clone(),
                client: invoice.client,
                status: invoice.status,
                tone: invoice.tone,
                amount: invoice.amount,
            })
            .collect();
        let (search, filter, select, sorted) =
            (page.clone(), page.clone(), page.clone(), page.clone());
        let (order_select, order_sorted) = (page.clone(), page.clone());
        let heading = |text: &'static str| {
            div()
                .pb(px(8.0))
                .text_size(px(13.0))
                .line_height(px(17.0))
                .text_color(colors.ink_muted)
                .font_weight(FontWeight::MEDIUM)
                .child(text)
        };

        div()
            .flex()
            .flex_col()
            .gap(px(16.0))
            .max_w(px(900.0))
            .child(div().child(heading("Filter bar, bulk actions and resizable columns")).child(
                Table::new("invoices")
                    .caption("Invoices")
                    .rows(shown)
                    .row_id(|invoice: &Invoice| invoice.id.clone().into())
                    .resizable(true)
                    .selectable(true)
                    .selected(self.selected.clone())
                    .on_selection_change(move |ids, _, cx| {
                        select.update(cx, |page, cx| {
                            page.selected = ids.to_vec();
                            cx.notify();
                        })
                    })
                    .sort(self.sort.clone())
                    .on_sort_change(move |sort, _, cx| {
                        sorted.update(cx, |page, cx| {
                            page.sort = sort.cloned();
                            cx.notify();
                        })
                    })
                    .toolbar(
                        TableToolbar::new("invoice-tools")
                            .search_placeholder("Search clients")
                            .on_search_change(move |value, _, cx| {
                                search.update(cx, |page, cx| {
                                    page.query = value.to_string();
                                    cx.notify();
                                })
                            })
                            .filters([
                                TableFilter::new("Paid", "Paid"),
                                TableFilter::new("Overdue", "Overdue"),
                                TableFilter::new("Draft", "Draft"),
                            ])
                            .filter_value(self.filter.clone())
                            .on_filter_change(move |value, _, cx| {
                                filter.update(cx, |page, cx| {
                                    page.filter = value.to_vec();
                                    cx.notify();
                                })
                            })
                            .bulk_actions(
                                Button::new("export", "Export").icon(IconName::Download),
                            ),
                    )
                    .columns([
                        TableColumn::new("id", "Invoice")
                            .width(px(100.0))
                            .min_width(px(80.0))
                            .cell(|invoice: &Invoice, _, _| invoice.id.clone()),
                        TableColumn::new("client", "Client")
                            .min_width(px(120.0))
                            .sortable(|invoice: &Invoice| invoice.client)
                            .cell(|invoice: &Invoice, _, _| invoice.client),
                        TableColumn::new("status", "Status")
                            .width(px(160.0))
                            .cell(|invoice: &Invoice, _, _| {
                                Badge::new(invoice.status).tone(invoice.tone).dot(true)
                            }),
                        TableColumn::new("total", "Total")
                            .align(TableAlign::Right)
                            .numeric(true)
                            .sortable(|invoice: &Invoice| invoice.amount)
                            .cell(|invoice: &Invoice, _, _| money(invoice.amount)),
                    ])
                    .child(TableEmpty::new().child("No invoice matches the filters")),
            ))
            .child(div().child(heading("Virtual list: 10,000 rows with a sticky header")).child(
                Table::new("orders")
                    .caption("Orders")
                    .rows(self.orders.clone())
                    .row_id(|order: &Order| order.id.clone().into())
                    .virtual_rows(true)
                    .max_height(px(280.0))
                    .selectable(true)
                    .selected(self.order_selected.clone())
                    .on_selection_change(move |ids, _, cx| {
                        order_select.update(cx, |page, cx| {
                            page.order_selected = ids.to_vec();
                            cx.notify();
                        })
                    })
                    .sort(self.order_sort.clone())
                    .on_sort_change(move |sort, _, cx| {
                        order_sorted.update(cx, |page, cx| {
                            page.order_sort = sort.cloned();
                            cx.notify();
                        })
                    })
                    .columns([
                        TableColumn::new("id", "Order")
                            .width(px(140.0))
                            .sortable(|order: &Order| order.id.clone())
                            .cell(|order: &Order, _, _| order.id.clone()),
                        TableColumn::new("client", "Client")
                            .sortable(|order: &Order| order.client)
                            .cell(|order: &Order, _, _| order.client),
                        TableColumn::new("date", "Date")
                            .width(px(140.0))
                            .sortable(|order: &Order| order.date.clone())
                            .cell(|order: &Order, _, _| order.date.clone()),
                        TableColumn::new("total", "Total")
                            .align(TableAlign::Right)
                            .numeric(true)
                            .width(px(140.0))
                            .sortable(|order: &Order| order.cents)
                            .cell(|order: &Order, _, _| money(order.cents as f64 / 100.0)),
                    ]),
            ))
    }
}
