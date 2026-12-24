use super::{column, matrix, row, row_block, size, stack, still};
use gpui::{
    AnyView, App, AppContext, Context, Entity, FontWeight, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    Button, ButtonVariant, Card, CardContent, CardHeader, CardTitle, Group, GroupLayout,
    IconButton, IconName, Input, InputState, Stat,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "Grid", view: grid },
    super::Tab { label: "Sizes", view: sizes },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            stack()
                .child(row_block(
                    "Horizontal",
                    Group::new("view")
                        .label("View")
                        .child(Button::new("day", "Day"))
                        .child(Button::new("week", "Week"))
                        .child(Button::new("month", "Month").variant(ButtonVariant::Primary)),
                    cx,
                ))
                .child(row_block(
                    "Vertical",
                    Group::new("stack")
                        .label("Stack")
                        .layout(GroupLayout::Vertical)
                        .child(Button::new("top", "Top"))
                        .child(Button::new("middle", "Middle"))
                        .child(Button::new("bottom", "Bottom")),
                    cx,
                ))
                .child(row_block(
                    "Icons",
                    Group::new("align")
                        .label("Align")
                        .child(IconButton::new("add", "Add", IconName::Add))
                        .child(IconButton::new("search", "Search", IconName::Search))
                        .child(IconButton::new("close", "Close", IconName::Close)),
                    cx,
                ))
        },
        cx,
    )
}

fn metric(title: &'static str, value: &'static str) -> Card {
    Card::new()
        .child(CardHeader::new().child(CardTitle::new(title)))
        .child(
            CardContent::new().child(
                div()
                    .text_size(px(24.0))
                    .line_height(px(30.0))
                    .font_weight(FontWeight::SEMIBOLD)
                    .child(value),
            ),
        )
}

fn grid(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["preview"], &["130", "190", "280"], cx, |row, _| {
                div()
                    .w(px(600.0))
                    .child(
                        Group::new(("widths", row))
                            .layout(GroupLayout::Grid)
                            .min_width(px([130.0, 190.0, 280.0][row]))
                            .child(metric("Revenue", "R$ 48.2k"))
                            .child(metric("Customers", "1,284"))
                            .child(metric("Churn", "2.1%"))
                            .child(metric("Open tickets", "37")),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            ["sm", "md", "lg"]
                .iter()
                .enumerate()
                .fold(stack(), |stack, (index, text)| {
                    stack.child(row_block(
                        text,
                        Group::new(("group", index))
                            .label(format!("View {text}"))
                            .child(Button::new(("day", index), "Day").size(size(index)))
                            .child(Button::new(("week", index), "Week").size(size(index)))
                            .child(
                                Button::new(("month", index), "Month")
                                    .size(size(index))
                                    .variant(ButtonVariant::Primary),
                            ),
                        cx,
                    ))
                })
        },
        cx,
    )
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    search: Entity<InputState>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            search: cx.new(|cx| InputState::new(window, cx)),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        column()
            .child(
                row().child(
                    Group::new("view")
                        .label("View")
                        .child(Button::new("day", "Day"))
                        .child(Button::new("week", "Week"))
                        .child(Button::new("month", "Month").variant(ButtonVariant::Primary)),
                ),
            )
            .child(
                row().child(
                    Group::new("search")
                        .label("Search")
                        .child(
                            div().w(px(220.0)).child(
                                Input::new("query", &self.search)
                                    .aria_label("Search invoices")
                                    .placeholder("Search invoices"),
                            ),
                        )
                        .child(Button::new("go", "Search").variant(ButtonVariant::Primary)),
                ),
            )
            .child(
                row().child(
                    Group::new("stack")
                        .label("Stack")
                        .layout(GroupLayout::Vertical)
                        .child(Button::new("top", "Top"))
                        .child(Button::new("bottom", "Bottom")),
                ),
            )
            .child(
                Group::new("metrics")
                    .label("Metrics")
                    .layout(GroupLayout::Grid)
                    .min_width(px(180.0))
                    .child(Stat::new("Revenue", "R$ 48.2k"))
                    .child(Stat::new("Customers", "1,284"))
                    .child(Stat::new("Churn", "2.1%")),
            )
    }
}
