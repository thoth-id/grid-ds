use super::{column, row, row_block, size, stack, still};
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    Button, ButtonVariant, Group, IconButton, IconName, Input, InputState, Orientation,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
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
                        .orientation(Orientation::Vertical)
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
                        .orientation(Orientation::Vertical)
                        .child(Button::new("top", "Top"))
                        .child(Button::new("bottom", "Bottom")),
                ),
            )
    }
}
