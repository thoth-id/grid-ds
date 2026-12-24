use crate::playground;
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div,
    prelude::*, px,
};
use grid_gpui::{Button, Group, GroupLayout, InputState, Stat};

const LABEL: &str = "Period";

const LAYOUTS: &[(&str, GroupLayout)] = &[
    ("horizontal", GroupLayout::Horizontal),
    ("vertical", GroupLayout::Vertical),
    ("grid", GroupLayout::Grid),
];
const METRICS: [(&str, &str); 3] = [
    ("Revenue", "R$ 48.2k"),
    ("Customers", "1,284"),
    ("Churn", "2.1%"),
];
const MIN_WIDTHS: &[(&str, u16)] = &[("130", 130), ("200", 200), ("280", 280)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    layout: GroupLayout,
    min_width: u16,
}

const INITIAL: Values = Values {
    layout: GroupLayout::Horizontal,
    min_width: 200,
};

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a group with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    if values.layout == GroupLayout::Grid {
        return grid_code(values, label);
    }

    let mut names = vec!["Button", "Group"];
    let mut call = String::new();

    if values.layout != INITIAL.layout {
        names.push("GroupLayout");
        call = format!("\n    .layout(GroupLayout::{:?})", values.layout);
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::ParentElement;
{imports}

Group::new("period")
    .label({label:?}){call}
    .child(Button::new("day", "Day"))
    .child(Button::new("week", "Week"))
    .child(Button::new("month", "Month"))"#
    )
}

fn grid_code(values: &Values, label: &str) -> String {
    let imports = playground::use_grid(&["Group", "GroupLayout", "Stat"]);
    let (gpui, min_width) = if values.min_width == INITIAL.min_width {
        ("use gpui::ParentElement;", String::new())
    } else {
        (
            "use gpui::{ParentElement, px};",
            format!("\n    .min_width(px({}.0))", values.min_width),
        )
    };
    let cells: String = METRICS
        .iter()
        .map(|(title, value)| format!("\n    .child(Stat::new({title:?}, {value:?}))"))
        .collect();

    format!(
        "{gpui}\n{imports}\n\nGroup::new(\"metrics\")\n    .label({label:?})\n    \
         .layout(GroupLayout::Grid){min_width}{cells}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label = self.label.read(cx).value();
        let group = Group::new("playground-group").label(label.clone());
        let preview: AnyElement = match values.layout {
            GroupLayout::Horizontal | GroupLayout::Vertical => group
                .layout(values.layout)
                .child(Button::new("playground-day", "Day"))
                .child(Button::new("playground-week", "Week"))
                .child(Button::new("playground-month", "Month"))
                .into_any_element(),
            GroupLayout::Grid => div()
                .w_full()
                .child(
                    group
                        .layout(GroupLayout::Grid)
                        .min_width(px(values.min_width.into()))
                        .children(METRICS.map(|(title, value)| Stat::new(title, value))),
                )
                .into_any_element(),
        };
        let props = vec![
            playground::segmented(
                "layout",
                LAYOUTS,
                values.layout,
                |view: &mut Self, value| view.values.layout = value,
                cx,
            ),
            playground::segmented(
                "min_width",
                MIN_WIDTHS,
                values.min_width,
                |view: &mut Self, value| view.values.min_width = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];

        playground::frame(
            "group-playground",
            preview,
            props,
            content,
            values != INITIAL || label != LABEL,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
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

        assert!(code.contains("use grid_gpui::{Button, Group};"));
        assert!(!code.contains("layout"));
    }

    #[test]
    fn a_vertical_group_imports_its_layout() {
        let values = Values {
            layout: GroupLayout::Vertical,
            ..INITIAL
        };
        let code = code(&values, "Stack");

        assert!(code.contains("use grid_gpui::{Button, Group, GroupLayout};"));
        assert!(code.contains(".label(\"Stack\")\n    .layout(GroupLayout::Vertical)"));
    }

    #[test]
    fn a_grid_writes_its_cells_and_leaves_out_the_default_width() {
        let grid = Values {
            layout: GroupLayout::Grid,
            ..INITIAL
        };
        let narrow = Values {
            min_width: 130,
            ..grid
        };

        assert!(!code(&grid, LABEL).contains("min_width"));
        assert!(code(&grid, LABEL).contains(".child(Stat::new(\"Churn\", \"2.1%\"))"));
        assert!(code(&narrow, LABEL).contains(".min_width(px(130.0))"));
    }
}
