use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{IconName, InputState, Size, TileItem, TilePicker};

const LABEL: &str = "Source";

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const COLUMNS: &[(&str, usize)] = &[("2", 2), ("3", 3)];
const SOURCES: [(&str, &str, IconName); 3] = [
    ("microphone", "Microphone", IconName::Mic),
    ("camera", "Camera", IconName::Videocam),
    ("screen", "Screen", IconName::ScreenShare),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    columns: usize,
    locked: bool,
    multiple: bool,
    size: Size,
}

const INITIAL: Values = Values {
    columns: 3,
    locked: false,
    multiple: false,
    size: Size::Md,
};

struct Playground {
    label: Entity<InputState>,
    value: Vec<SharedString>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        value: vec!["microphone".into()],
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a picker with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["IconName"];
    let mut calls = format!("\n    .label({label:?})");

    if values.columns != 3 {
        calls.push_str(&format!("\n    .columns({})", values.columns));
    }

    if values.multiple {
        calls.push_str("\n    .multiple(true)");
    }

    if values.locked {
        calls.push_str("\n    .locked(true)");
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    names.extend(["TileItem", "TilePicker"]);

    let rows: String = SOURCES
        .iter()
        .map(|&(value, label, icon)| {
            format!("        TileItem::new({value:?}, {label:?}).icon(IconName::{icon:?}),\n")
        })
        .collect();
    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nTilePicker::new(\"source\"){calls}\n    .items([\n{rows}    ])\n    .value([\"microphone\"])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let picker = TilePicker::new("playground-tiles")
            .label(label.clone())
            .columns(values.columns)
            .multiple(values.multiple)
            .locked(values.locked)
            .size(values.size)
            .items(
                SOURCES.map(|(value, label, icon)| TileItem::new(value, label).icon(icon)),
            )
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.value = value.to_vec();
                    cx.notify();
                })
            });
        let preview = div().w(px(360.0)).max_w_full().child(picker);
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::segmented(
                "columns",
                COLUMNS,
                values.columns,
                |view: &mut Self, value| view.values.columns = value,
                cx,
            ),
            playground::switch(
                "multiple",
                values.multiple,
                false,
                |view: &mut Self, value| {
                    view.values.multiple = value;
                    view.value = vec!["microphone".into()];
                },
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| view.values.locked = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "tile-picker-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.value = vec!["microphone".into()];
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            code(&values, &label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::{IconName, TileItem, TilePicker};"));
        assert!(!code.contains(".columns"));
        assert!(!code.contains(".multiple"));
        assert!(!code.contains("Size"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            columns: 2,
            locked: true,
            multiple: true,
            size: Size::Lg,
        };

        let code = code(&values, LABEL);

        assert!(code.contains("IconName, Size, TileItem, TilePicker"));
        assert!(code.contains(".columns(2)\n    .multiple(true)\n    .locked(true)"));
    }
}
