#[path = "../../../../examples/pix_payment/countdown.rs"]
mod countdown;
#[path = "../../../../examples/pix_payment/paid.rs"]
mod paid;
#[path = "../../../../examples/pix_payment/payer_types_the_amount.rs"]
mod payer_types_the_amount;
mod playground;
#[path = "../../../../examples/pix_payment/waiting_for_payment.rs"]
mod waiting_for_payment;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "PixPayment",
            note: "Made with PixPayment::new(id, code), where code is a PixPayload \
                   or a ready string. The code box cannot take focus.",
            rows: &[
                api(
                    "amount",
                    &["f64"],
                    None,
                    "Shows an amount with a ready string. It does not change the code.",
                ),
                api(
                    "expires_at",
                    &["Instant"],
                    None,
                    "Shows a countdown and ends the code at zero.",
                ),
                api("now", &["Instant"], None, "Fixes the clock. No timer runs."),
                api(
                    "status",
                    &["PixStatus"],
                    None,
                    "Without it the code waits until the countdown ends.",
                ),
                api("size", &["impl Into<Pixels>"], Some("192px"), "Size of the QR code."),
                api(
                    "on_copy",
                    &["Fn(&str, &mut Window, &mut App)"],
                    None,
                    "Runs after the code was copied.",
                ),
                api(
                    "on_expire",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs once when the countdown ends.",
                ),
                api(
                    "on_regenerate",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "The payer asked for a new code.",
                ),
            ],
        },
        ApiPart {
            name: "PixPayload",
            note: "Made with PixPayload::new(key, name, city). build() returns the code or a PixError.",
            rows: &[
                api("amount", &["f64"], None, "Written into the code and shown."),
                api("description", &["impl Into<String>"], None, "Text inside the code."),
                api("txid", &["impl Into<String>"], Some("'***'"), "1 to 25 letters or digits."),
            ],
        },
    ],
    donts: &[
        "Show an expired QR code.",
    ],
    dos: &[
        "Show it where the payer chose Pix, and create a new code when asked.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pix_payment/waiting_for_payment.rs"),
            text: "The amount is shown and written into the code.",
            title: "Waiting for payment",
            tsx: include_str!("../../../../examples/pix_payment/waiting_for_payment.tsx"),
            view: |_, cx| stateless(waiting_for_payment::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pix_payment/countdown.rs"),
            text: "Generate a new code to start a 15 minute countdown.",
            title: "Countdown",
            tsx: include_str!("../../../../examples/pix_payment/countdown.tsx"),
            view: countdown::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pix_payment/paid.rs"),
            text: "The app sets the state when it receives the payment.",
            title: "Paid",
            tsx: include_str!("../../../../examples/pix_payment/paid.tsx"),
            view: |_, cx| stateless(paid::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/pix_payment/payer_types_the_amount.rs"),
            text: "Without an amount, the bank app asks for it.",
            title: "Payer types the amount",
            tsx: include_str!("../../../../examples/pix_payment/payer_types_the_amount.tsx"),
            view: |_, cx| stateless(payer_types_the_amount::example, cx),
        },
    ],
    instead: &[
        ("QrCode", "Only the code, with your own layout."),
        ("Alert", "Only the result of a payment."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the Copy or Generate button."),
        key(&["Enter", "Space"], "Copies the code, or asks for a new one."),
    ],
    mouse: &[],
    name: "pix_payment",
    playground: Some(playground::view),
    summary: "What a payer needs to pay with Pix: amount, QR code, copy and paste code, countdown and state.",
};
