use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{PixPayload, PixPayment, PixStatus};
use std::time::{Duration, Instant};

const STATUSES: &[(&str, PixStatus)] = &[
    ("waiting", PixStatus::Waiting),
    ("paid", PixStatus::Paid),
    ("expired", PixStatus::Expired),
];

const SIZES: &[(&str, u16)] = &[("140", 140), ("192", 192)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    amount: bool,
    countdown: bool,
    size: u16,
    status: PixStatus,
}

const INITIAL: Values = Values {
    amount: true,
    countdown: false,
    size: 192,
    status: PixStatus::Waiting,
};

struct Playground {
    expires_at: Option<Instant>,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        expires_at: None,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a payment with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["PixPayload", "PixPayment"];
    let mut calls = String::new();
    let has_countdown = values.countdown && values.status == PixStatus::Waiting;
    let amount = if values.amount {
        "\n    .amount(349.9)"
    } else {
        ""
    };

    if has_countdown {
        calls.push_str("\n    .expires_at(expires_at)");
    }

    if values.size != INITIAL.size {
        calls.push_str(&format!("\n    .size(px({}.0))", values.size));
    }

    if values.status != PixStatus::Waiting {
        names.push("PixStatus");
        calls.push_str(&format!("\n    .status(PixStatus::{:?})", values.status));
    }

    if has_countdown || values.status == PixStatus::Expired {
        calls.push_str("\n    .on_regenerate(create_code)");
    }

    let imports = playground::use_grid(&names);
    let px = if values.size == INITIAL.size {
        ""
    } else {
        "use gpui::px;\n"
    };

    format!(
        "{px}{imports}\n\nlet code = PixPayload::new(\n    \"pagamentos@example.com\",\n    \
         \"Example Store\",\n    \"São Paulo\",\n){amount};\n\n\
         PixPayment::new(\"order\", code){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;

        // A change of status or countdown clears the deadline, so a new countdown starts here.
        if values.countdown && self.expires_at.is_none() {
            self.expires_at = Some(cx.background_executor().now() + Duration::from_secs(15 * 60));
        }

        let view = cx.entity();
        let mut fields =
            PixPayload::new("pagamentos@example.com", "Example Store", "São Paulo");

        if values.amount {
            fields = fields.amount(349.9);
        }

        let payment = PixPayment::new("playground-payment", fields)
            .size(px(f32::from(values.size)))
            .status(values.status)
            .when_some(self.expires_at, PixPayment::expires_at)
            .on_regenerate(move |_, cx| {
                view.update(cx, |view, cx| {
                    view.values.status = PixStatus::Waiting;
                    view.expires_at = None;
                    cx.notify();
                })
            });
        let props = vec![
            playground::segmented(
                "status",
                STATUSES,
                values.status,
                |view: &mut Self, value| {
                    view.values.status = value;
                    view.expires_at = None;
                },
                cx,
            ),
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
        ];
        let content = vec![
            playground::switch(
                "amount",
                values.amount,
                false,
                |view: &mut Self, value| view.values.amount = value,
                cx,
            ),
            playground::switch(
                "countdown",
                values.countdown,
                values.status != PixStatus::Waiting,
                |view: &mut Self, value| {
                    view.values.countdown = value;
                    view.expires_at = None;
                },
                cx,
            ),
        ];

        playground::frame(
            "pix-payment-playground",
            div().w_full().max_w(px(720.0)).child(payment),
            props,
            content,
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.expires_at = None;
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
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::{PixPayload, PixPayment};"));
        assert!(code.contains(".amount(349.9);"));
        assert!(code.ends_with("PixPayment::new(\"order\", code)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            amount: false,
            countdown: false,
            size: 140,
            status: PixStatus::Expired,
        };

        let code = code(&values);

        assert!(code.starts_with(
            "use gpui::px;\nuse grid_gpui::{PixPayload, PixPayment, PixStatus};"
        ));
        assert!(!code.contains(".amount("));
        assert!(code.contains(".size(px(140.0))"));
        assert!(code.contains(".status(PixStatus::Expired)"));
        assert!(code.contains(".on_regenerate(create_code)"));
    }

    #[test]
    fn countdown_is_written_only_while_waiting() {
        let values = Values {
            countdown: true,
            ..INITIAL
        };

        assert!(code(&values).contains(".expires_at(expires_at)"));

        let values = Values {
            status: PixStatus::Paid,
            ..values
        };

        assert!(!code(&values).contains(".expires_at("));
    }
}
