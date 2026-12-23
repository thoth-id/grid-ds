use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Accordion, AccordionItem};

const SECTIONS: [(&str, &str, &str); 3] = [
    ("billing", "When am I charged?", "On the first day of each month."),
    ("cancel", "Can I cancel?", "Yes. Your plan stays active until the period ends."),
    ("refunds", "Do you offer refunds?", "Within 14 days of the first payment."),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    multiple: bool,
    open: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    multiple: false,
    open: true,
};

struct Playground {
    open: Vec<SharedString>,
    values: Values,
}

impl Playground {
    /// Puts the open sections back to the ones the `open` value starts with.
    fn restart(&mut self) {
        self.open = first_open(&self.values);
    }
}

fn first_open(values: &Values) -> Vec<SharedString> {
    if values.open {
        vec![SECTIONS[0].0.into()]
    } else {
        Vec::new()
    }
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        open: first_open(&INITIAL),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of an accordion with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let items: String = SECTIONS
        .iter()
        .map(|&(value, title, content)| {
            let disabled = if values.disabled && value == "refunds" {
                "\n        .disabled(true)"
            } else {
                ""
            };

            format!(
                "        AccordionItem::new(\n            {value:?},\n            {title:?},\n            {content:?},\n        ){disabled},\n"
            )
        })
        .collect();
    let imports = playground::use_grid(&["Accordion", "AccordionItem"]);
    let multiple = if values.multiple {
        "\n    .multiple(true)"
    } else {
        ""
    };
    let value = if values.open {
        "\n// Start with `open` holding \"billing\".\n"
    } else {
        "\n"
    };

    format!(
        r#"{imports}
{value}
Accordion::new("faq")
    .items([
{items}    ]){multiple}
    .value(open)
    .on_value_change(|_open, _window, _cx| {{
        // Store the open sections in your view.
    }})"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let items = SECTIONS.map(|(value, title, content)| {
            AccordionItem::new(value, title, content)
                .disabled(values.disabled && value == "refunds")
        });
        let accordion = Accordion::new("playground-accordion")
            .items(items)
            .multiple(values.multiple)
            .value(self.open.clone())
            .on_value_change(move |open, _, cx| {
                view.update(cx, |view, cx| {
                    view.open = open.to_vec();
                    cx.notify();
                })
            });
        let props = vec![
            playground::switch(
                "multiple",
                values.multiple,
                false,
                |view: &mut Self, value| {
                    view.values.multiple = value;
                    view.restart();
                },
                cx,
            ),
            playground::switch(
                "open",
                values.open,
                false,
                |view: &mut Self, value| {
                    view.values.open = value;
                    view.restart();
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

        playground::frame(
            "accordion-playground",
            div().w_full().max_w(px(420.0)).child(accordion),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.restart();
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
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values {
            disabled: false,
            multiple: false,
            open: false,
        });

        assert!(code.starts_with("use grid_gpui::{Accordion, AccordionItem};"));
        assert!(!code.contains(".multiple("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains("billing\"."));
    }

    #[test]
    fn changed_values_are_written() {
        let code = code(&Values {
            disabled: true,
            multiple: true,
            open: true,
        });

        assert!(code.contains(".multiple(true)"));
        assert!(code.contains(".disabled(true)"));
        assert!(code.contains("Start with `open` holding \"billing\"."));
    }
}
