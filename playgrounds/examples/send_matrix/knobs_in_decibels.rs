use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{SendCell, SendColumn, SendControl, SendMatrix, SendRow, SendUnit, SendValues};

struct KnobsInDecibels {
    /// Whether the Monitor and Record columns are hidden.
    hidden: [bool; 2],
    sends: SendValues,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let mut sends = SendValues::new();

    for (row, column, level) in [
        ("host", "monitor", -6.0),
        ("host", "record", 0.0),
        ("guest", "monitor", -12.0),
        ("guest", "record", 0.0),
    ] {
        sends.set(row, column, SendCell { level, on: true });
    }

    cx.new(|_| KnobsInDecibels {
        hidden: [false; 2],
        sends,
    })
    .into()
}

impl Render for KnobsInDecibels {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_cell, on_hidden) = (cx.entity(), cx.entity());
        let matrix = SendMatrix::new("monitor", "Monitor sends")
            .control(SendControl::Knob)
            .unit(SendUnit::Db)
            .rows([SendRow::new("host", "Host"), SendRow::new("guest", "Guest")])
            .columns([
                SendColumn::new("monitor", "Monitor").hidden(self.hidden[0]),
                SendColumn::new("record", "Record").hidden(self.hidden[1]),
            ])
            .value(self.sends.clone())
            .on_cell_change(move |row, column, cell, _, cx| {
                on_cell.update(cx, |page, cx| {
                    page.sends.set(row.to_string(), column.to_string(), cell);
                    cx.notify();
                })
            })
            .on_hidden_change(move |column, hidden, _, cx| {
                on_hidden.update(cx, |page, cx| {
                    page.hidden[usize::from(column == "record")] = hidden;
                    cx.notify();
                })
            });

        div().w_full().child(matrix)
    }
}
