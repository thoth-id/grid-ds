use super::{block, column, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, PixPayload, PixPayment, PixStatus, SegmentedControl, SegmentedControlItem,
    tokens,
};
use std::time::{Duration, Instant};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    let now = cx.background_executor().now();

    cx.new(|_| Page {
        status: PixStatus::Waiting,
        expires_at: now + Duration::from_secs(14 * 60 + 32),
        copies: 0,
    })
    .into()
}

struct Page {
    status: PixStatus,
    expires_at: Instant,
    copies: usize,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let copied = page.clone();
        let regenerate = page.clone();
        let expire = page.clone();
        let changed = page;
        let muted = cx.theme().colors.ink_muted;
        let status = match self.status {
            PixStatus::Waiting => "waiting",
            PixStatus::Paid => "paid",
            PixStatus::Expired => "expired",
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .max_w(px(760.0))
            .child(
                SegmentedControl::new("status")
                    .label("State")
                    .items([
                        SegmentedControlItem::new("waiting", "Waiting"),
                        SegmentedControlItem::new("paid", "Paid"),
                        SegmentedControlItem::new("expired", "Expired"),
                    ])
                    .value(status)
                    .on_value_change(move |value, _, cx| {
                        changed.update(cx, |page, cx| {
                            page.status = match value.as_ref() {
                                "paid" => PixStatus::Paid,
                                "expired" => PixStatus::Expired,
                                _ => PixStatus::Waiting,
                            };
                            cx.notify();
                        })
                    }),
            )
            .child(
                PixPayment::new(
                    "pix",
                    PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
                        .amount(349.9)
                        .txid("PED20481"),
                )
                .expires_at(self.expires_at)
                .status(self.status)
                .on_copy(move |_, _, cx| {
                    copied.update(cx, |page, cx| {
                        page.copies += 1;
                        cx.notify();
                    })
                })
                .on_regenerate(move |_, cx| {
                    let now = cx.background_executor().now();

                    regenerate.update(cx, |page, cx| {
                        page.expires_at = now + Duration::from_secs(15 * 60);
                        page.status = PixStatus::Waiting;
                        cx.notify();
                    })
                })
                .on_expire(move |_, cx| {
                    expire.update(cx, |page, cx| {
                        page.status = PixStatus::Expired;
                        cx.notify();
                    })
                }),
            )
            .child(
                div()
                    .text_color(muted)
                    .child(format!("Codes copied: {}", self.copies)),
            )
    }
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let now = cx.background_executor().now();

            let states = [("waiting", PixStatus::Waiting), ("paid", PixStatus::Paid), ("expired", PixStatus::Expired)];

            column().children(states.into_iter().enumerate().map(|(index, (label, status))| {
                block(
                    label,
                    div().w_full().max_w(px(760.0)).child(
                        PixPayment::new(
                            ("state", index),
                            PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
                                .amount(349.9)
                                .txid("PED20481"),
                        )
                        .size(px(140.0))
                        .now(now)
                        .expires_at(now + Duration::from_secs(14 * 60 + 32))
                        .status(status),
                    ),
                    cx,
                )
            }))
        },
        cx,
    )
}
