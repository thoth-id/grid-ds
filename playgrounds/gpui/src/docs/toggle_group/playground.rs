use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{IconName, InputState, Size, ToggleGroup, ToggleGroupItem};

const LABEL: &str = "Sources";

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const KINDS: &[(&str, bool)] = &[("multiple", true), ("single", false)];
const SOURCES: [(&str, &str, IconName); 3] = [
    ("mic", "Microphone", IconName::Mic),
    ("camera", "Camera", IconName::Videocam),
    ("screen", "Screen", IconName::ScreenShare),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled_item: bool,
    icons: bool,
    multiple: bool,
    size: Size,
}

const INITIAL: Values = Values {
    disabled_item: false,
    icons: false,
    multiple: true,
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
        value: vec!["mic".into()],
        values: INITIAL,
    })
    .into()
}

fn items(values: &Values) -> [ToggleGroupItem; 3] {
    SOURCES.map(|(value, label, icon)| {
        let item =
            ToggleGroupItem::new(value, label).disabled(values.disabled_item && value == "screen");

        if values.icons { item.icon(icon) } else { item }
    })
}

/// Returns the code of a group with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = Vec::new();
    let mut calls = format!("\n    .label({label:?})");

    if values.icons {
        names.push("IconName");
    }

    if values.size != Size::default() {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if !values.multiple {
        calls.push_str("\n    .multiple(false)");
    }

    names.extend(["ToggleGroup", "ToggleGroupItem"]);

    let rows: String = SOURCES
        .iter()
        .map(|&(value, label, icon)| {
            let mut row = format!("        ToggleGroupItem::new({value:?}, {label:?})");

            if values.icons {
                row.push_str(&format!("\n            .icon(IconName::{icon:?})"));
            }

            if values.disabled_item && value == "screen" {
                row.push_str("\n            .disabled(true)");
            }

            row.push_str(",\n");
            row
        })
        .collect();
    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nToggleGroup::new(\"sources\"){calls}\n    .items([\n{rows}    ])\n    .value([\"mic\"])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let group = ToggleGroup::new("playground-toggle-group")
            .label(label.clone())
            .multiple(values.multiple)
            .size(values.size)
            .items(items(&values))
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.value = value.to_vec();
                    cx.notify();
                })
            });
        let props = vec![
            playground::segmented(
                "type",
                KINDS,
                values.multiple,
                |view: &mut Self, value| {
                    view.values.multiple = value;
                    view.value.truncate(1);
                },
                cx,
            ),
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::switch(
                "icons",
                values.icons,
                false,
                |view: &mut Self, value| view.values.icons = value,
                cx,
            ),
            playground::switch(
                "disabled_item",
                values.disabled_item,
                false,
                |view: &mut Self, value| view.values.disabled_item = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "toggle-group-playground",
            group,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.value = vec!["mic".into()];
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

        assert!(code.starts_with("use grid_gpui::{ToggleGroup, ToggleGroupItem};"));
        assert!(!code.contains("Size"));
        assert!(!code.contains("multiple"));
        assert!(!code.contains(".icon("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            disabled_item: true,
            icons: true,
            multiple: false,
            size: Size::Sm,
        };

        let code = code(&values, LABEL);

        assert!(code.contains("IconName, Size, ToggleGroup, ToggleGroupItem"));
        assert!(code.contains(".size(Size::Sm)\n    .multiple(false)"));
        assert!(code.contains(".icon(IconName::ScreenShare)\n            .disabled(true)"));
    }
}
