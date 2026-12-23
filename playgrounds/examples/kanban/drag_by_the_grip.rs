use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{Button, Kanban, KanbanColumn, Size, tokens};

#[derive(Clone)]
struct Ticket {
    id: &'static str,
    title: &'static str,
}

struct DragByTheGrip {
    columns: Vec<KanbanColumn<Ticket>>,
    opened: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let ticket = |id, title| Ticket { id, title };
    let columns = vec![
        KanbanColumn::new("open", "Open").items([
            ticket("login", "Login fails on Safari"),
            ticket("receipt", "Receipt shows the wrong total"),
        ]),
        KanbanColumn::new("closed", "Closed").items([ticket("export", "Export times out")]),
    ];

    cx.new(|_| DragByTheGrip {
        columns,
        opened: "nothing".into(),
    })
    .into()
}

impl Render for DragByTheGrip {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (view, opener) = (cx.entity(), cx.entity());
        let board = Kanban::new("tickets", |ticket: &Ticket| ticket.id.into())
            .columns(self.columns.clone())
            .handle(true)
            .card_label(|ticket| ticket.title.into())
            .render_card(move |ticket, _, _| {
                let (opener, title) = (opener.clone(), ticket.title);
                let button = Button::new(format!("open-{}", ticket.id), "Open the ticket")
                    .size(Size::Sm)
                    .on_click(move |_, _, cx| {
                        opener.update(cx, |view, cx| {
                            view.opened = title.into();
                            cx.notify();
                        })
                    });

                div()
                    .flex()
                    .flex_col()
                    .items_start()
                    .gap(tokens::SPACE_2)
                    .child(ticket.title)
                    .child(button)
                    .into_any_element()
            })
            .on_columns_change(move |columns, _, _, cx| {
                view.update(cx, |view, cx| {
                    view.columns = columns;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .child(board)
            .child(format!("Opened: {}", self.opened))
    }
}
