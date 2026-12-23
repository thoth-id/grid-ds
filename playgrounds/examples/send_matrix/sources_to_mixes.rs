use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{IconName, SendCell, SendColumn, SendMatrix, SendRow, SendValues};

struct SourcesToMixes {
    /// Whether the Phones and Stream columns are hidden.
    hidden: [bool; 2],
    master: [f32; 2],
    sends: SendValues,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let mut sends = SendValues::new();

    for (row, column, level, on) in [
        ("mic", "phones", 60.0, true),
        ("mic", "stream", 80.0, true),
        ("system", "phones", 40.0, true),
        ("system", "stream", 30.0, false),
    ] {
        sends.set(row, column, SendCell { level, on });
    }

    cx.new(|_| SourcesToMixes {
        hidden: [false; 2],
        master: [70.0, 90.0],
        sends,
    })
    .into()
}

fn index_of(column: &str) -> usize {
    usize::from(column == "stream")
}

impl Render for SourcesToMixes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_cell, on_hidden, on_master) = (cx.entity(), cx.entity(), cx.entity());
        let matrix = SendMatrix::new("sends", "Sends")
            .rows([
                SendRow::new("mic", "Mic")
                    .description("Shure SM7B")
                    .icon(IconName::Mic)
                    .level(-14.0),
                SendRow::new("system", "System")
                    .description("All other apps")
                    .icon(IconName::DesktopWindows)
                    .level(-22.0),
            ])
            .columns([
                SendColumn::new("phones", "Phones")
                    .icon(IconName::Headphones)
                    .hidden(self.hidden[0]),
                SendColumn::new("stream", "Stream")
                    .icon(IconName::Podcasts)
                    .hidden(self.hidden[1]),
            ])
            .master([("phones", self.master[0]), ("stream", self.master[1])])
            .value(self.sends.clone())
            .on_cell_change(move |row, column, cell, _, cx| {
                on_cell.update(cx, |page, cx| {
                    page.sends.set(row.to_string(), column.to_string(), cell);
                    cx.notify();
                })
            })
            .on_hidden_change(move |column, hidden, _, cx| {
                on_hidden.update(cx, |page, cx| {
                    page.hidden[index_of(column)] = hidden;
                    cx.notify();
                })
            })
            .on_master_change(move |column, level, _, cx| {
                on_master.update(cx, |page, cx| {
                    page.master[index_of(column)] = level;
                    cx.notify();
                })
            });

        div().w_full().child(matrix)
    }
}
