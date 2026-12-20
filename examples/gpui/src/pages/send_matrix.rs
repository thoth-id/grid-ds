use super::bar_chart::caption;
use super::knob::{Bench, bench};
use super::meter::levels;
use gpui::{AnyView, App, Div, Entity, IntoElement, Window, div, prelude::*, px};
use grid_gpui::{
    IconName, SendCell, SendColumn, SendControl, SendMatrix, SendRow, SendValues, Size, Toggle,
};

const SOURCES: [(&str, &str, IconName, &str); 6] = [
    ("mic", "Mic", IconName::Mic, "Shure SM7B"),
    ("system", "System", IconName::DesktopWindows, "All other apps"),
    ("browser", "Browser", IconName::Public, "Chrome"),
    ("music", "Music", IconName::MusicNote, "Spotify"),
    ("voice", "Voice", IconName::ChatBubble, "Discord"),
    ("sfx", "Soundboard", IconName::GraphicEq, "Stream Deck"),
];

const MIXES: [(&str, &str, IconName, &str); 3] = [
    ("personal", "Personal", IconName::Headphones, "Headphones"),
    ("chat", "Chat", IconName::ChatBubble, "Discord output"),
    ("stream", "Stream", IconName::Sensors, "OBS"),
];

/// Returns the sends of the React preview: levels that cycle, and every fourth one off.
fn seed(page: &Bench, prefix: &str) -> SendValues {
    let mut values = SendValues::new();

    for (i, (row, ..)) in SOURCES.iter().enumerate() {
        for (j, (column, ..)) in MIXES.iter().enumerate() {
            let initial = SendCell {
                level: [80.0, 55.0, 100.0, 30.0, 65.0, 45.0][(i + j * 2) % 6],
                on: (i + j) % 4 != 3,
            };
            let key = format!("{prefix}-{row}-{column}");

            values.set(
                *row,
                *column,
                SendCell {
                    level: page.number(&format!("{key}-level"), initial.level),
                    on: page.flag(&format!("{key}-on"), initial.on),
                },
            );
        }
    }

    values
}

fn matrix(
    prefix: &'static str,
    label: &'static str,
    control: SendControl,
    hidden: &'static [&'static str],
    is_sfx_muted: bool,
    page: &Bench,
    handle: &Entity<Bench>,
    window: &mut Window,
) -> SendMatrix {
    let l = levels(SOURCES.len(), 1.1, window);
    let rows = SOURCES.iter().enumerate().map(|(index, (id, label, icon, description))| {
        SendRow::new(*id, *label)
            .icon(*icon)
            .description(*description)
            .level(l[index])
            .muted(page.flag(&format!("{prefix}-{id}-muted"), is_sfx_muted && *id == "sfx"))
    });
    let columns = MIXES.iter().map(|(id, label, icon, description)| {
        SendColumn::new(*id, *label)
            .icon(*icon)
            .description(*description)
            .hidden(page.flag(&format!("{prefix}-{id}-hidden"), hidden.contains(id)))
    });
    let (store_level, store_on) = (handle.clone(), handle.clone());
    let (store_hidden, store_master) = (handle.clone(), handle.clone());
    let actions = handle.clone();
    let muted_now: Vec<bool> = SOURCES
        .iter()
        .map(|(id, ..)| page.flag(&format!("{prefix}-{id}-muted"), is_sfx_muted && *id == "sfx"))
        .collect();

    SendMatrix::new(prefix, label)
        .control(control)
        .rows(rows)
        .columns(columns)
        .value(seed(page, prefix))
        .master(MIXES.iter().zip([90.0, 70.0, 100.0]).map(|((id, ..), level)| {
            (*id, page.number(&format!("{prefix}-master-{id}"), level))
        }))
        .on_cell_change(move |row, column, cell, window, cx| {
            let key = format!("{prefix}-{row}-{column}");

            Bench::store(&store_level, &format!("{key}-level"))(cell.level, window, cx);
            Bench::store_flag(&store_on, &format!("{key}-on"))(cell.on, window, cx);
        })
        .on_hidden_change(move |column, is_hidden, window, cx| {
            Bench::store_flag(&store_hidden, &format!("{prefix}-{column}-hidden"))(is_hidden, window, cx)
        })
        .on_master_change(move |column, level, window, cx| {
            Bench::store(&store_master, &format!("{prefix}-master-{column}"))(level, window, cx)
        })
        .row_actions(move |row, _, _| {
            let key = format!("{prefix}-{row}-muted");
            let index = SOURCES.iter().position(|(id, ..)| *id == row).unwrap_or(0);

            Toggle::new(format!("{prefix}-mute-{row}"), format!("Mute {row}"))
                .icon(IconName::VolumeOff)
                .icon_only(true)
                .size(Size::Sm)
                .pressed(muted_now[index])
                .on_pressed_change({
                    let store = Bench::store_flag(&actions, &key);

                    move |pressed, window, cx| store(pressed, window, cx)
                })
                .into_any_element()
        })
}

fn section(text: &'static str, matrix: SendMatrix, cx: &App) -> Div {
    div().child(caption(text, cx)).child(matrix)
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, cx| {
            div()
                .flex()
                .flex_col()
                .gap(px(8.0))
                .child(section(
                    "Fader sends in percent. Mute a row to dim it, hide a column to collapse it.",
                    matrix("stream-mixer", "Stream mixer sends", SendControl::Fader, &[], true, page, handle, window),
                    cx,
                ))
                .child(div().h(px(8.0)))
                .child(section(
                    "Knob sends, one column hidden.",
                    matrix("compact-mixer", "Compact mixer sends", SendControl::Knob, &["chat"], false, page, handle, window),
                    cx,
                ))
        },
        cx,
    )
}
