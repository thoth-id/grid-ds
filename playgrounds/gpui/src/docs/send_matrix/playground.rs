use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    IconName, SendCell, SendColumn, SendControl, SendMatrix, SendRow, SendUnit, SendValues, Size,
    Toggle,
};
use std::collections::HashMap;

const CONTROLS: &[(&str, SendControl)] =
    &[("fader", SendControl::Fader), ("knob", SendControl::Knob)];

const UNITS: &[(&str, SendUnit)] = &[("percent", SendUnit::Percent), ("db", SendUnit::Db)];

const SOURCES: [(&str, &str, &str, f32); 2] = [
    ("mic", "Mic", "Mute Mic", -14.0),
    ("music", "Music", "Mute Music", -22.0),
];

const MIXES: [(&str, &str); 2] = [("phones", "Phones"), ("stream", "Stream")];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    control: SendControl,
    levels: bool,
    master: bool,
    row_actions: bool,
    unit: SendUnit,
}

const INITIAL: Values = Values {
    control: SendControl::Fader,
    levels: true,
    master: false,
    row_actions: false,
    unit: SendUnit::Percent,
};

/// What the matrix lets people change.
struct Desk {
    hidden: [bool; 2],
    master: HashMap<&'static str, f32>,
    muted: [bool; 2],
    sends: SendValues,
    /// Whether anything in the matrix was changed, as `SendValues` cannot be compared.
    is_touched: bool,
}

/// Returns the first sends, row by row: the source, the mix, the level and whether it is on.
fn first_sends(unit: SendUnit) -> [(&'static str, &'static str, f32, bool); 4] {
    let (high, low) = match unit {
        SendUnit::Percent => (80.0, 40.0),
        SendUnit::Db => (0.0, -12.0),
    };

    [
        ("mic", "phones", low, true),
        ("mic", "stream", high, true),
        ("music", "phones", high, true),
        ("music", "stream", low, false),
    ]
}

impl Desk {
    fn new(unit: SendUnit) -> Self {
        let mut sends = SendValues::new();

        for (row, column, level, on) in first_sends(unit) {
            sends.set(row, column, SendCell { level, on });
        }

        Self {
            hidden: [false; 2],
            master: HashMap::new(),
            muted: [false; 2],
            sends,
            is_touched: false,
        }
    }
}

struct Playground {
    desk: Desk,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        desk: Desk::new(INITIAL.unit),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a matrix with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["SendCell", "SendColumn"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if values.control == SendControl::Knob {
        names.push("SendControl");
        call(".control(SendControl::Knob)".to_string());
    }

    names.extend(["SendMatrix", "SendRow"]);

    if values.unit == SendUnit::Db {
        names.push("SendUnit");
        call(".unit(SendUnit::Db)".to_string());
    }

    names.push("SendValues");

    let rows: String = SOURCES
        .iter()
        .enumerate()
        .map(|(index, (id, label, _, level))| {
            let mut row = format!("SendRow::new({id:?}, {label:?})");

            if values.levels {
                row.push_str(&format!(".level({level:?})"));
            }

            if values.row_actions {
                row.push_str(&format!(".muted(muted[{index}])"));
            }

            format!("\n        {row},")
        })
        .collect();
    let columns: String = MIXES
        .iter()
        .map(|(id, label)| format!("\n        SendColumn::new({id:?}, {label:?}),"))
        .collect();
    let sends: String = first_sends(values.unit)
        .iter()
        .map(|(row, column, level, on)| format!("\n    ({row:?}, {column:?}, {level:?}, {on}),"))
        .collect();
    let mut setup = format!(
        "let mut sends = SendValues::new();\n\nfor (row, column, level, on) in [{sends}\n] {{\n    sends.set(row, column, SendCell {{ level, on }});\n}}"
    );

    call(format!(".rows([{rows}\n    ])"));
    call(format!(".columns([{columns}\n    ])"));

    if values.master {
        call(".master([(\"phones\", 0.0), (\"stream\", 0.0)])".to_string());
        call(
            ".on_master_change(|column, level, _, cx| {\n        // Keep `level` for `column`.\n    })"
                .to_string(),
        );
    }

    if values.row_actions {
        names.extend(["Size", "Toggle"]);
        setup.push_str("\n\n// Which rows are muted, kept by your app.\nlet muted = [false, false];");

        let arms = format!(
            "{:?} => ({:?}, muted[0]),\n            _ => ({:?}, muted[1]),",
            SOURCES[0].0, SOURCES[0].2, SOURCES[1].2
        );
        let toggle = "Toggle::new(label, label)\n            .icon(IconName::VolumeOff)\n            .icon_only(true)\n            .size(Size::Sm)\n            .pressed(is_muted)\n            .on_pressed_change(|pressed, _, cx| {\n                // Keep `pressed` for this row, in `muted`.\n            })\n            .into_any_element()";

        call(format!(
            ".row_actions(move |row, _, _| {{\n        let (label, is_muted) = match row {{\n            {arms}\n        }};\n\n        {toggle}\n    }})"
        ));
        names.insert(0, "IconName");
    }

    call(".value(sends)".to_string());
    call(
        ".on_cell_change(|row, column, cell, _, cx| {\n        // Set `cell` in the values you keep.\n    })"
            .to_string(),
    );
    call(
        ".on_hidden_change(|column, hidden, _, cx| {\n        // Keep it and pass it to `SendColumn::hidden`.\n    })"
            .to_string(),
    );

    let mut imports = playground::use_grid(&names);

    if values.row_actions {
        imports = format!("use gpui::prelude::*;\n{imports}");
    }

    format!("{imports}\n\n{setup}\n\nSendMatrix::new(\"sends\", \"Sends\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let desk = &self.desk;
        let muted = desk.muted;
        let desk_is_touched = desk.is_touched;
        let (on_cell, on_hidden) = (cx.entity(), cx.entity());
        let (on_master, on_mute) = (cx.entity(), cx.entity());
        let rows = SOURCES
            .iter()
            .enumerate()
            .map(|(index, &(id, label, _, level))| {
                let row = SendRow::new(id, label).muted(values.row_actions && muted[index]);

                if values.levels {
                    row.level(level)
                } else {
                    row
                }
            });
        let columns = MIXES.iter().enumerate().map(|(index, &(id, label))| {
            SendColumn::new(id, label).hidden(desk.hidden[index])
        });
        let matrix = SendMatrix::new("playground-sends", "Sends")
            .control(values.control)
            .unit(values.unit)
            .rows(rows)
            .columns(columns)
            .value(desk.sends.clone())
            .on_cell_change(move |row, column, cell, _, cx| {
                on_cell.update(cx, |view, cx| {
                    view.desk
                        .sends
                        .set(row.to_string(), column.to_string(), cell);
                    view.desk.is_touched = true;
                    cx.notify();
                })
            })
            .on_hidden_change(move |column, hidden, _, cx| {
                on_hidden.update(cx, |view, cx| {
                    view.desk.hidden[usize::from(column == MIXES[1].0)] = hidden;
                    view.desk.is_touched = true;
                    cx.notify();
                })
            });
        let matrix = if values.master {
            matrix
                .master(MIXES.map(|(id, _)| (id, desk.master.get(id).copied().unwrap_or(0.0))))
                .on_master_change(move |column, level, _, cx| {
                    on_master.update(cx, |view, cx| {
                        let column = MIXES[usize::from(column == MIXES[1].0)].0;

                        view.desk.master.insert(column, level);
                        view.desk.is_touched = true;
                        cx.notify();
                    })
                })
        } else {
            matrix
        };
        let matrix = if values.row_actions {
            matrix.row_actions(move |row, _, _| {
                let index = usize::from(row == SOURCES[1].0);
                let view = on_mute.clone();

                Toggle::new(SOURCES[index].2, SOURCES[index].2)
                    .icon(IconName::VolumeOff)
                    .icon_only(true)
                    .size(Size::Sm)
                    .pressed(muted[index])
                    .on_pressed_change(move |pressed, _, cx| {
                        view.update(cx, |view, cx| {
                            view.desk.muted[index] = pressed;
                            view.desk.is_touched = true;
                            cx.notify();
                        })
                    })
                    .into_any_element()
            })
        } else {
            matrix
        };
        let props = vec![
            playground::segmented(
                "control",
                CONTROLS,
                values.control,
                |view: &mut Self, value| view.values.control = value,
                cx,
            ),
            playground::segmented(
                "unit",
                UNITS,
                values.unit,
                // The levels of the two units differ, so a change of unit starts over.
                |view: &mut Self, value| {
                    view.values.unit = value;
                    view.desk = Desk::new(value);
                },
                cx,
            ),
            playground::switch(
                "levels",
                values.levels,
                false,
                |view: &mut Self, value| view.values.levels = value,
                cx,
            ),
            playground::switch(
                "master",
                values.master,
                false,
                |view: &mut Self, value| view.values.master = value,
                cx,
            ),
            playground::switch(
                "row_actions",
                values.row_actions,
                false,
                |view: &mut Self, value| view.values.row_actions = value,
                cx,
            ),
        ];

        playground::wide_frame(
            "send-matrix-playground",
            div().w_full().child(matrix),
            props,
            Vec::new(),
            values != INITIAL || desk_is_touched,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.desk = Desk::new(INITIAL.unit);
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
    fn default_props_are_left_out_of_the_code() {
        let code = code(&Values {
            levels: false,
            ..INITIAL
        });

        assert!(code.starts_with(
            "use grid_gpui::{SendCell, SendColumn, SendMatrix, SendRow, SendValues};"
        ));
        assert!(!code.contains(".control("));
        assert!(!code.contains(".level("));
        assert!(!code.contains(".master("));
        assert!(code.contains("(\"music\", \"stream\", 40.0, false),"));
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let code = code(&Values {
            control: SendControl::Knob,
            master: true,
            row_actions: true,
            unit: SendUnit::Db,
            ..INITIAL
        });

        assert!(code.contains("=> (\"Mute Mic\", muted[0]),"));
        assert!(code.contains(".on_pressed_change("));

        for name in ["IconName", "SendControl", "SendUnit", "Size", "Toggle"] {
            assert!(code.split(';').nth(1).is_some_and(|line| line.contains(name)), "{name}");
        }
    }
}
