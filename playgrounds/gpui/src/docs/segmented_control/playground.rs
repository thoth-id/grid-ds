use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{SegmentedControl, SegmentedControlItem};

const PERIODS: &[(&str, &str)] = &[
    ("day", "Day"),
    ("week", "Week"),
    ("month", "Month"),
    ("quarter", "Quarter"),
    ("year", "Year"),
];
const VALUES: &[(&str, &str)] = &[
    ("day", "day"),
    ("week", "week"),
    ("month", "month"),
    ("quarter", "quarter"),
    ("year", "year"),
];
const COUNTS: &[(&str, usize)] = &[("3", 3), ("4", 4), ("5", 5)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    items: usize,
    value: &'static str,
}

const INITIAL: Values = Values {
    disabled: false,
    items: 3,
    value: "week",
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the chosen value, or the last enabled item when it is not shown or is disabled.
fn shown_value(values: &Values) -> &'static str {
    let enabled = &PERIODS[..values.items - usize::from(values.disabled)];

    if enabled.iter().any(|(value, _)| *value == values.value) {
        values.value
    } else {
        enabled[enabled.len() - 1].0
    }
}

/// Returns the code of a control with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let imports = playground::use_grid(&["SegmentedControl", "SegmentedControlItem"]);
    let items: String = PERIODS
        .iter()
        .take(values.items)
        .enumerate()
        .map(|(index, (value, label))| {
            let disabled = if values.disabled && index == values.items - 1 {
                ".disabled(true)"
            } else {
                ""
            };

            format!("        SegmentedControlItem::new({value:?}, {label:?}){disabled},\n")
        })
        .collect();

    format!(
        "{imports}\n\nSegmentedControl::new(\"period\")\n    .label(\"Period\")\n    \
         .items([\n{items}    ])\n    .value({:?})",
        shown_value(values)
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let items = PERIODS
            .iter()
            .take(values.items)
            .enumerate()
            .map(|(index, (value, label))| {
                SegmentedControlItem::new(*value, *label)
                    .disabled(values.disabled && index == values.items - 1)
            });
        let control = SegmentedControl::new("playground-segmented")
            .label("Period")
            .items(items)
            .value(shown_value(&values))
            .on_value_change(move |value, _, cx| {
                if let Some(&(_, period)) = VALUES.iter().find(|(name, _)| *name == value.as_ref()) {
                    view.update(cx, |view, cx| {
                        view.values.value = period;
                        cx.notify();
                    })
                }
            });
        let props = vec![
            playground::select(
                "value",
                VALUES,
                values.value,
                |view: &mut Self, value| view.values.value = value,
                cx,
            ),
            playground::segmented(
                "items",
                COUNTS,
                values.items,
                |view: &mut Self, value| view.values.items = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let is_changed = values != INITIAL;
        let source = code(&values);

        playground::frame(
            "segmented-control-playground",
            control,
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, _, _| view.values = INITIAL,
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_first_values_write_three_items() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::{SegmentedControl, SegmentedControlItem};"));
        assert!(code.contains("SegmentedControlItem::new(\"month\", \"Month\"),"));
        assert!(!code.contains("quarter"));
        assert!(!code.contains(".disabled("));
        assert!(code.ends_with(".value(\"week\")"));
    }

    #[test]
    fn the_value_stays_on_an_enabled_item_that_is_shown() {
        let hidden = Values {
            value: "year",
            ..INITIAL
        };
        let disabled = Values {
            disabled: true,
            value: "month",
            ..INITIAL
        };

        assert!(code(&hidden).ends_with(".value(\"month\")"));
        assert!(code(&disabled).ends_with(".value(\"week\")"));
        assert_eq!(shown_value(&INITIAL), "week");
    }

    #[test]
    fn the_last_item_is_the_disabled_one() {
        let values = Values {
            disabled: true,
            items: 4,
            ..INITIAL
        };

        let code = code(&values);

        assert!(code.contains("\"Quarter\").disabled(true),"));
        assert_eq!(code.matches(".disabled(true)").count(), 1);
    }
}
