use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Field, InputCheckbox, InputCheckboxOption, tokens};

const REPORTS: [(&str, &str); 3] = [
    ("invoices", "Invoices"),
    ("payments", "Payments"),
    ("refunds", "Refunds"),
];

struct SelectAll {
    selected: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SelectAll {
        selected: vec!["invoices".into()],
    })
    .into()
}

impl Render for SelectAll {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let all = self.selected.len() == REPORTS.len();
        let options = REPORTS.map(|(value, label)| InputCheckboxOption::new(value, label));

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputCheckbox::new("all")
                    .label("Select all")
                    .checked(all)
                    .indeterminate(!all && !self.selected.is_empty())
                    .on_checked_change(move |checked, _, cx| {
                        view.update(cx, |view, cx| {
                            view.selected = if checked {
                                REPORTS.map(|(value, _)| value.into()).to_vec()
                            } else {
                                Vec::new()
                            };
                            cx.notify();
                        });
                    }),
            )
            .child(
                Field::new().label("Reports").child(
                    InputCheckbox::new("reports")
                        .label("Reports")
                        .options(options)
                        .value(self.selected.clone())
                        .on_value_change(cx.listener(|view, values: &[SharedString], _, cx| {
                            view.selected = values.to_vec();
                            cx.notify();
                        })),
                ),
            )
    }
}
