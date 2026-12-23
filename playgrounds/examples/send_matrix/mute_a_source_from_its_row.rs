use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    IconName, SendCell, SendColumn, SendMatrix, SendRow, SendValues, Size, Toggle,
};

const ROWS: [(&str, &str, &str); 2] = [
    ("mic", "Mic", "Mute Mic"),
    ("music", "Music", "Mute Music"),
];

struct MuteASourceFromItsRow {
    hidden: bool,
    muted: [bool; 2],
    sends: SendValues,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let mut sends = SendValues::new();

    for (row, level) in [("mic", 80.0), ("music", 35.0)] {
        sends.set(row, "stream", SendCell { level, on: true });
    }

    cx.new(|_| MuteASourceFromItsRow {
        hidden: false,
        muted: [false, true],
        sends,
    })
    .into()
}

impl Render for MuteASourceFromItsRow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_cell, on_mute) = (cx.entity(), cx.entity());
        let on_hidden = cx.entity();
        let muted = self.muted;
        let rows = ROWS
            .into_iter()
            .enumerate()
            .map(|(index, (id, label, _))| SendRow::new(id, label).muted(muted[index]));
        let matrix = SendMatrix::new("stream", "Stream sends")
            .rows(rows)
            .columns([SendColumn::new("stream", "Stream").hidden(self.hidden)])
            .value(self.sends.clone())
            .on_cell_change(move |row, column, cell, _, cx| {
                on_cell.update(cx, |page, cx| {
                    page.sends.set(row.to_string(), column.to_string(), cell);
                    cx.notify();
                })
            })
            .on_hidden_change(move |_, hidden, _, cx| {
                on_hidden.update(cx, |page, cx| {
                    page.hidden = hidden;
                    cx.notify();
                })
            })
            .row_actions(move |row, _, _| {
                let index = usize::from(row == "music");
                let view = on_mute.clone();

                Toggle::new(ROWS[index].2, ROWS[index].2)
                    .icon(IconName::VolumeOff)
                    .icon_only(true)
                    .size(Size::Sm)
                    .pressed(muted[index])
                    .on_pressed_change(move |pressed, _, cx| {
                        view.update(cx, |page, cx| {
                            page.muted[index] = pressed;
                            cx.notify();
                        })
                    })
                    .into_any_element()
            });

        div().w_full().child(matrix)
    }
}
