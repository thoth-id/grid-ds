use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Sortable, SortableLayout};

type Step = (&'static str, &'static str);

const STEPS: [Step; 4] = [
    ("build", "Build"),
    ("test", "Test"),
    ("review", "Review"),
    ("deploy", "Deploy"),
];

const LAYOUTS: &[(&str, SortableLayout)] = &[
    ("vertical", SortableLayout::Vertical),
    ("horizontal", SortableLayout::Horizontal),
    ("grid", SortableLayout::Grid),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    handle: bool,
    layout: SortableLayout,
    locked: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    handle: false,
    layout: SortableLayout::Vertical,
    locked: false,
};

struct Playground {
    steps: Vec<Step>,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        steps: STEPS.to_vec(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a list with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let steps: String = STEPS
        .iter()
        .map(|(id, label)| format!("\n        ({id:?}, {label:?}),"))
        .collect();
    let mut calls = String::from("\n    .label(\"Pipeline\")");
    let mut names = vec!["Sortable"];

    if values.layout != SortableLayout::Vertical {
        names.push("SortableLayout");
        calls.push_str(&format!("\n    .layout(SortableLayout::{:?})", values.layout));
    }

    if values.handle {
        calls.push_str("\n    .handle(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    if values.locked {
        calls.push_str("\n    .locked(|step| step.0 == \"deploy\")");
    }

    calls.push_str(&format!("\n    .items([{steps}\n    ])"));
    calls.push_str("\n    .item_label(|step| step.1.into())");
    calls.push_str("\n    .render_item(|step, _, _| div().child(step.1).into_any_element())");
    calls.push_str(
        "\n    .on_items_change(|steps, _, cx| {\n        // Keep `steps` as the new order.\n    })",
    );

    format!(
        "use gpui::{{div, prelude::*}};\n{}\n\ntype Step = (&'static str, &'static str);\n\n\
         Sortable::new(\"pipeline\", |step: &Step| step.0.into()){calls}",
        playground::use_grid(&names)
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let sortable = Sortable::new("playground-sortable", |step: &Step| step.0.into())
            .label("Pipeline")
            .layout(values.layout)
            .handle(values.handle)
            .disabled(values.disabled)
            .items(self.steps.clone())
            .item_label(|step| step.1.into())
            .render_item(|step, _, _| div().child(step.1).into_any_element())
            .on_items_change(move |steps, _, cx| {
                view.update(cx, |view, cx| {
                    view.steps = steps;
                    cx.notify();
                })
            })
            .when(values.locked, |sortable| {
                sortable.locked(|step| step.0 == "deploy")
            });
        let props = vec![
            playground::select(
                "layout",
                LAYOUTS,
                values.layout,
                |view: &mut Self, value| view.values.layout = value,
                cx,
            ),
            playground::switch(
                "handle",
                values.handle,
                false,
                |view: &mut Self, value| view.values.handle = value,
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| {
                    view.values.locked = value;
                    // The locked step must be last, so a dragged order starts over.
                    view.steps = STEPS.to_vec();
                },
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
        let width = if values.layout == SortableLayout::Vertical {
            360.0
        } else {
            560.0
        };

        playground::frame(
            "sortable-playground",
            div().w_full().max_w(px(width)).child(sortable),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.steps = STEPS.to_vec();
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
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use gpui::{div, prelude::*};\nuse grid_gpui::Sortable;"));
        assert!(!code.contains(".layout("));
        assert!(!code.contains(".handle("));
        assert!(!code.contains(".locked("));
        assert!(!code.contains(".disabled("));
    }

    #[test]
    fn another_layout_is_imported() {
        let code = code(&Values {
            layout: SortableLayout::Grid,
            locked: true,
            ..INITIAL
        });

        assert!(code.contains("use grid_gpui::{Sortable, SortableLayout};"));
        assert!(code.contains(".layout(SortableLayout::Grid)"));
        assert!(code.contains(".locked("));
    }
}
