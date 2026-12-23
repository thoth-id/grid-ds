use super::{block, column, phone, row};
use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, FontWeight, IntoElement, Render, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, BottomSheet, Button, ButtonVariant, Icon, IconName, Input, InputState, List,
    ListLeading, ListRow, OpenHandle, Snap, close_dialog,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Snaps", view: snaps },
    super::Tab { label: "Options", view: options },
];

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    pix: OpenHandle,
    key: Entity<InputState>,
    amount: Entity<InputState>,
    message: Entity<InputState>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            pix: OpenHandle::new(cx),
            key: cx.new(|cx| {
                InputState::new(window, cx).with_value("marina.costa@email.com.br", window, cx)
            }),
            amount: cx.new(|cx| InputState::new(window, cx).with_value("150,00", window, cx)),
            message: cx.new(|cx| InputState::new(window, cx)),
        }
    }
}

fn back(title: &'static str, text: &'static str, muted: gpui::Hsla) -> Div {
    column()
        .gap(px(16.0))
        .p(px(16.0))
        .child(div().text_size(px(20.0)).font_weight(FontWeight::SEMIBOLD).child(title))
        .child(div().text_color(muted).child(text))
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let muted = cx.theme().colors.ink_muted;
        let addresses = [
            ("Home", "120 Acacia Street, Pinheiros", IconName::Home),
            ("Work", "1578 Paulista Avenue, Bela Vista", IconName::Business),
            ("Mom", "940 Augusta Street, Consolação", IconName::Favorite),
            ("Gym", "55 Oscar Freire Street, Jardins", IconName::FitnessCenter),
            ("New office", "3477 Brigadeiro Faria Lima Avenue", IconName::Business),
        ];
        let rows = addresses.into_iter().enumerate().map(|(index, (title, description, icon))| {
            ListRow::new(index, title)
                .description(description)
                .child(ListLeading::new().child(Icon::new(icon).size(px(20.0))))
                .on_click(|_, _, _| {})
        });
        let pix = self.pix.clone();

        row()
            .items_start()
            .gap(px(16.0))
            .child(
                phone(cx)
                    .child(back("Checkout", "Delivery in 35 to 45 minutes. Total R$ 48,90.", muted))
                    .child(
                        BottomSheet::new("address", "Delivery address")
                            .contained(true)
                            .default_open(true)
                            .padded(false)
                            .snap_points([Snap::Percent(40.0), Snap::Percent(90.0)])
                            .child(List::new("addresses").label("Saved addresses").children(rows)),
                    ),
            )
            .child(
                phone(cx)
                    .child(back("Wallet", "Available balance: R$ 1.284,50.", muted).child(
                        Button::new("pix-open", "Send with Pix")
                            .variant(ButtonVariant::Primary)
                            .on_click(move |_, window, cx| pix.open(window, cx)),
                    ))
                    .child(
                        BottomSheet::new("pix", "Send with Pix")
                            .contained(true)
                            .handle(&self.pix)
                            .snap_points([Snap::Percent(60.0), Snap::Percent(90.0)])
                            .child(
                                column()
                                    .child(Input::new("pix-key", &self.key).label("Pix key"))
                                    .child(
                                        Input::new("pix-amount", &self.amount)
                                            .label("Amount")
                                            .prefix("R$"),
                                    )
                                    .child(
                                        Input::new("pix-message", &self.message)
                                            .label("Message")
                                            .placeholder("December rent"),
                                    ),
                            )
                            .footer(
                                Button::new("pix-confirm", "Confirm transfer")
                                    .variant(ButtonVariant::Primary)
                                    .block(true)
                                    .on_click(|_, window, cx| close_dialog(window, cx)),
                            ),
                    ),
            )
    }
}

struct Specimen {
    handles: [OpenHandle; 3],
    options: bool,
}

fn snaps(_window: &mut Window, cx: &mut App) -> AnyView {
    specimen(false, cx)
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    specimen(true, cx)
}

fn specimen(options: bool, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen {
        handles: [OpenHandle::new(cx), OpenHandle::new(cx), OpenHandle::new(cx)],
        options,
    })
    .into()
}

impl Specimen {
    /// A 390 by 420 phone with the button that opens its sheet.
    fn phone(&self, index: usize, caption: &'static str, sheet: BottomSheet, cx: &App) -> Div {
        let colors = &cx.theme().colors;
        let handle = self.handles[index].clone();
        let sheet = sheet
            .contained(true)
            .padded(true)
            .handle(&self.handles[index])
            .child("Pick a time for delivery. Orders placed before noon arrive today.");

        block(
            caption,
            div()
                .relative()
                .flex_none()
                .w(px(390.0))
                .h(px(420.0))
                .border_1()
                .border_color(colors.line)
                .bg(colors.bg)
                .overflow_hidden()
                .child(
                    back("Checkout", "Delivery in 35 to 45 minutes.", colors.ink_muted).child(
                        Button::new(("open", index), "Choose a time")
                            .on_click(move |_, window, cx| handle.open(window, cx)),
                    ),
                )
                .child(sheet),
            cx,
        )
    }
}

impl Render for Specimen {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let sheet = |id: &'static str| BottomSheet::new(id, "Delivery time");
        let cells = if self.options {
            [
                ("Padded", sheet("padded").snap_points([Snap::Percent(50.0)])),
                (
                    "No close button",
                    sheet("no-close")
                        .show_close(false)
                        .snap_points([Snap::Percent(50.0)]),
                ),
                (
                    "With footer",
                    sheet("footer").snap_points([Snap::Percent(50.0)]).footer(
                        Button::new("confirm", "Confirm time")
                            .variant(ButtonVariant::Primary)
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    ),
                ),
            ]
        } else {
            [
                ("Half", sheet("half").snap_points([Snap::Percent(50.0)])),
                (
                    "Two snaps",
                    sheet("two").snap_points([Snap::Percent(40.0), Snap::Percent(90.0)]),
                ),
                ("Full", sheet("full").snap_points([Snap::Percent(90.0)])),
            ]
        };

        row()
            .items_start()
            .children(
                cells
                    .into_iter()
                    .enumerate()
                    .map(|(index, (caption, sheet))| self.phone(index, caption, sheet, cx)),
            )
    }
}
