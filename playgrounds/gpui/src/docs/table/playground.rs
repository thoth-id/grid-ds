use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Table, TableAlign, TableColumn};

const STICKY_HEIGHT: f32 = 200.0;
const INVOICES: [(&str, &str, &str); 7] = [
    ("0042", "Acme Inc", "R$ 410.00"),
    ("0043", "North Studio", "R$ 820.00"),
    ("0044", "Green House", "R$ 1,230.00"),
    ("0045", "Pixel & Co", "R$ 1,640.00"),
    ("0046", "Aurora Cafe", "R$ 2,050.00"),
    ("0047", "Sun Books", "R$ 2,460.00"),
    ("0048", "Lima Market", "R$ 2,870.00"),
];

struct Invoice {
    client: &'static str,
    id: &'static str,
    total: &'static str,
}

#[derive(Clone, Copy, Default, PartialEq)]
struct Values {
    resizable: bool,
    selectable: bool,
    sticky_header: bool,
}

struct Playground {
    selected: Vec<SharedString>,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        selected: Vec::new(),
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a table with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = String::new();

    if values.selectable {
        calls.push_str(
            "\n    .selectable(true)\n    .selected(selected)\n    .on_selection_change(|_ids, _window, _cx| {\n        // Store the ids in your view.\n    })",
        );
    }

    if values.resizable {
        calls.push_str("\n    .resizable(true)");
    }

    if values.sticky_header {
        calls.push_str(&format!(
            "\n    .sticky_header(true)\n    .max_height(px({STICKY_HEIGHT:?}))"
        ));
    }

    let gpui_import = if values.selectable {
        "use gpui::{SharedString, px};"
    } else {
        "use gpui::px;"
    };
    let selected = if values.selectable {
        "\nlet selected: Vec<SharedString> = Vec::new();"
    } else {
        ""
    };
    let rows: String = INVOICES
        .iter()
        .map(|(id, client, total)| {
            format!("    Invoice {{ client: {client:?}, id: {id:?}, total: {total:?} }},\n")
        })
        .collect();
    let imports = playground::use_grid(&["Table", "TableAlign", "TableColumn"]);
    let row_id = if values.selectable {
        "\n    .row_id(|invoice: &Invoice| invoice.id.into())"
    } else {
        ""
    };

    format!(
        r#"{gpui_import}
{imports}

struct Invoice {{
    client: &'static str,
    id: &'static str,
    total: &'static str,
}}

let invoices = vec![
{rows}];{selected}

Table::new("invoices")
    .caption("Invoices")
    .rows(invoices){row_id}
    .columns([
        TableColumn::new("id", "Invoice")
            .width(px(100.0))
            .cell(|invoice: &Invoice, _, _| invoice.id),
        TableColumn::new("client", "Client").cell(|invoice: &Invoice, _, _| invoice.client),
        TableColumn::new("total", "Total")
            .align(TableAlign::Right)
            .numeric(true)
            .cell(|invoice: &Invoice, _, _| invoice.total),
    ]){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let rows: Vec<Invoice> = INVOICES
            .into_iter()
            .map(|(id, client, total)| Invoice { client, id, total })
            .collect();
        let table = Table::new("playground-table")
            .caption("Invoices")
            .rows(rows)
            .row_id(|invoice: &Invoice| invoice.id.into())
            .columns([
                TableColumn::new("id", "Invoice")
                    .width(px(100.0))
                    .cell(|invoice: &Invoice, _, _| invoice.id),
                TableColumn::new("client", "Client")
                    .cell(|invoice: &Invoice, _, _| invoice.client),
                TableColumn::new("total", "Total")
                    .align(TableAlign::Right)
                    .numeric(true)
                    .cell(|invoice: &Invoice, _, _| invoice.total),
            ])
            .selectable(values.selectable)
            .selected(self.selected.clone())
            .on_selection_change(move |ids, _, cx| {
                view.update(cx, |view, cx| {
                    view.selected = ids.to_vec();
                    cx.notify();
                })
            })
            .resizable(values.resizable)
            .sticky_header(values.sticky_header);
        let table = if values.sticky_header {
            table.max_height(px(STICKY_HEIGHT))
        } else {
            table
        };
        let props = vec![
            playground::switch(
                "selectable",
                values.selectable,
                false,
                |view: &mut Self, value| view.values.selectable = value,
                cx,
            ),
            playground::switch(
                "resizable",
                values.resizable,
                false,
                |view: &mut Self, value| view.values.resizable = value,
                cx,
            ),
            playground::switch(
                "sticky_header",
                values.sticky_header,
                false,
                |view: &mut Self, value| view.values.sticky_header = value,
                cx,
            ),
        ];

        playground::frame(
            "table-playground",
            div().w_full().child(table),
            props,
            Vec::new(),
            values != Values::default(),
            |view: &mut Self, _, _| {
                view.values = Values::default();
                view.selected.clear();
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
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values::default());

        assert!(code.starts_with("use gpui::px;\nuse grid_gpui::{Table, TableAlign, TableColumn};"));
        assert!(!code.contains("selectable"));
        assert!(!code.contains("resizable"));
        assert!(!code.contains("sticky_header"));
        assert!(!code.contains("row_id"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            resizable: true,
            selectable: true,
            sticky_header: true,
        };

        let code = code(&values);

        assert!(code.starts_with("use gpui::{SharedString, px};\n"));
        assert!(code.contains(".max_height(px(200.0))"));
        assert!(code.contains(".selectable(true)"));
        assert!(code.contains(".resizable(true)"));
    }
}
