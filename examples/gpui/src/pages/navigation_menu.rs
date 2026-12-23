use super::{block, column};
use gpui::{AnyView, App, Div, FontWeight, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Align, Button, ButtonVariant, IconName, NavigationItem, NavigationLink,
    NavigationMenu, Size, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let colors = cx.theme().colors.clone();
    let menu = NavigationMenu::new("site")
        .label("Site")
        .default_value("0")
        .items([
            NavigationItem::new("Product").links([
                NavigationLink::new("Invoicing")
                    .description("Issue NF-e and NFS-e in seconds.")
                    .icon(IconName::Description),
                NavigationLink::new("Bank reconciliation")
                    .description("Match Pix and boletos with no spreadsheet.")
                    .icon(IconName::Paid),
                NavigationLink::new("Payroll")
                    .description("Salaries, vacation and 13th pay on time.")
                    .icon(IconName::Group),
                NavigationLink::new("Reports")
                    .description("Cash flow and DRE for your accountant.")
                    .icon(IconName::BarChart),
            ]),
            NavigationItem::new("Solutions").links([
                NavigationLink::new("For accountants")
                    .description("Manage up to 200 clients in one place."),
                NavigationLink::new("For retail").description("Tax receipts at the counter."),
                NavigationLink::new("For startups")
                    .description("From MEI to Ltda without migrating."),
            ]),
            NavigationItem::new("Pricing").active(true).on_click(|_, _, _| {}),
            NavigationItem::new("Docs").on_click(|_, _, _| {}),
        ]);

    div()
        .flex()
        .items_center()
        .justify_between()
        .gap(tokens::SPACE_4)
        .pl(tokens::SPACE_4)
        .border_1()
        .border_color(colors.line)
        .child(
            div()
                .flex()
                .items_center()
                .child(
                    div()
                        .flex()
                        .items_center()
                        .gap(tokens::SPACE_2)
                        .mr(tokens::SPACE_6)
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_size(px(16.0))
                        .child(div().size(px(16.0)).bg(colors.ink))
                        .child("Contaflow"),
                )
                .child(menu),
        )
        .child(
            div()
                .flex()
                .child(
                    Button::new("sign-in", "Sign in")
                        .variant(ButtonVariant::Ghost)
                        .size(Size::Lg),
                )
                .child(
                    div().ml(px(-1.0)).child(
                        Button::new("start", "Start free, R$ 0")
                            .variant(ButtonVariant::Primary)
                            .size(Size::Lg),
                    ),
                ),
        )
}

fn product() -> [NavigationLink; 4] {
    [
        NavigationLink::new("Invoicing")
            .description("Issue NF-e and NFS-e in seconds.")
            .icon(IconName::Description),
        NavigationLink::new("Bank reconciliation")
            .description("Match Pix and boletos with no spreadsheet.")
            .icon(IconName::Paid),
        NavigationLink::new("Payroll")
            .description("Salaries, vacation and 13th pay on time.")
            .icon(IconName::Group),
        NavigationLink::new("Reports")
            .description("Cash flow and DRE for your accountant.")
            .icon(IconName::BarChart),
    ]
}

fn link(label: &'static str) -> NavigationItem {
    NavigationItem::new(label).on_click(|_, _, _| {})
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            column()
                .gap(tokens::SPACE_6)
                .child(block(
                    "Links",
                    NavigationMenu::new("links")
                        .label("Links")
                        .items([link("Product"), link("Pricing").active(true), link("Docs")]),
                    cx,
                ))
                .child(block(
                    "One column",
                    NavigationMenu::new("one").label("One column").items([
                        NavigationItem::new("Product").links(product()),
                        link("Pricing").active(true),
                    ]),
                    cx,
                ))
                .child(block(
                    "Two columns",
                    NavigationMenu::new("two").label("Two columns").items([
                        NavigationItem::new("Product").columns(2).links(product()),
                        link("Docs"),
                    ]),
                    cx,
                ))
                .child(block(
                    "Aligned to the end",
                    NavigationMenu::new("end").label("Aligned").items([
                        link("Docs"),
                        NavigationItem::new("Product")
                            .align(Align::End)
                            .links(product().into_iter().take(2)),
                    ]),
                    cx,
                ))
        },
        cx,
    )
}
