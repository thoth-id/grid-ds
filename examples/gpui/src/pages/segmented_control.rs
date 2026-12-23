use super::{row, row_block, stack, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{SegmentedControl, SegmentedControlItem};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Items", view: items },
];

fn items(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let control = |id: &'static str, label: &'static str, value: &'static str, items: Vec<SegmentedControlItem>| {
                SegmentedControl::new(id).label(label).items(items).value(value)
            };
            let item = SegmentedControlItem::new;

            stack()
                .child(row_block(
                    "Two options",
                    control("theme", "Theme", "light", vec![item("light", "Light"), item("dark", "Dark")]),
                    cx,
                ))
                .child(row_block(
                    "Three options",
                    control(
                        "density",
                        "Density",
                        "md",
                        vec![item("sm", "Compact"), item("md", "Comfortable"), item("lg", "Site")],
                    ),
                    cx,
                ))
                .child(row_block(
                    "Disabled option",
                    control(
                        "period",
                        "Period",
                        "week",
                        vec![
                            item("day", "Day"),
                            item("week", "Week"),
                            item("month", "Month"),
                            item("year", "Year").disabled(true),
                        ],
                    ),
                    cx,
                ))
                .child(row_block(
                    "Six options",
                    control(
                        "weekday",
                        "Weekday",
                        "wed",
                        vec![
                            item("mon", "Mon"),
                            item("tue", "Tue"),
                            item("wed", "Wed"),
                            item("thu", "Thu"),
                            item("fri", "Fri"),
                            item("sat", "Sat"),
                        ],
                    ),
                    cx,
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        period: "week".into(),
    })
    .into()
}

struct Page {
    period: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        row().child(
            SegmentedControl::new("period")
                .label("Period")
                .items([
                    SegmentedControlItem::new("day", "Day"),
                    SegmentedControlItem::new("week", "Week"),
                    SegmentedControlItem::new("month", "Month"),
                    SegmentedControlItem::new("year", "Year").disabled(true),
                ])
                .value(self.period.clone())
                .on_value_change(move |value, _, cx| {
                    page.update(cx, |page, cx| {
                        page.period = value.clone();
                        cx.notify();
                    })
                }),
        )
    }
}
