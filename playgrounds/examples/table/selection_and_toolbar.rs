use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{Button, IconName, Table, TableColumn, TableToolbar};

const CLIENTS: [&str; 4] = ["Acme Inc", "North Studio", "Green House", "Aurora Cafe"];

struct Selection {
    query: SharedString,
    selected: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Selection {
        query: SharedString::default(),
        selected: vec!["North Studio".into()],
    })
    .into()
}

impl Render for Selection {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (search, select) = (cx.entity(), cx.entity());
        let query = self.query.to_lowercase();
        let rows: Vec<&str> = CLIENTS
            .into_iter()
            .filter(|client| client.to_lowercase().contains(&query))
            .collect();

        Table::new("selection")
            .caption("Clients")
            .rows(rows)
            .row_id(|client: &&str| (*client).into())
            .selectable(true)
            .selected(self.selected.clone())
            .on_selection_change(move |ids, _, cx| {
                select.update(cx, |selection, cx| {
                    selection.selected = ids.to_vec();
                    cx.notify();
                })
            })
            .toolbar(
                TableToolbar::new("selection-tools")
                    .search_placeholder("Search clients")
                    .on_search_change(move |value, _, cx| {
                        search.update(cx, |selection, cx| {
                            selection.query = value.to_string().into();
                            cx.notify();
                        })
                    })
                    .bulk_actions(Button::new("export", "Export").icon(IconName::Download)),
            )
            .columns([TableColumn::new("client", "Client").cell(|client: &&str, _, _| *client)])
    }
}
