#[path = "../../../../examples/qr_code/a_link.rs"]
mod a_link;
mod playground;
#[path = "../../../../examples/qr_code/sizes.rs"]
mod sizes;
#[path = "../../../../examples/qr_code/value_that_does_not_fit.rs"]
mod value_that_does_not_fit;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "QrCode",
            note: "Made with QrCode::new(id, value), where value has up to 412 bytes.",
            rows: &[
                api(
                    "size",
                    &["impl Into<Pixels>"],
                    Some("192px"),
                    "Width and height, margin included.",
                ),
                api("label", &["impl Into<SharedString>"], Some("'QR code'"), "Accessible name."),
            ],
        },
    ],
    donts: &[
        "Recolour the modules or put a logo over them.",
    ],
    dos: &[
        "Keep the white margin around the code.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/qr_code/a_link.rs"),
            text: "Name it after what it opens.",
            title: "A link",
            tsx: include_str!("../../../../examples/qr_code/a_link.tsx"),
            view: |_, cx| stateless(a_link::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/qr_code/sizes.rs"),
            text: "Keep it at 160px or more. The default is 192px.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/qr_code/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/qr_code/value_that_does_not_fit.rs"),
            text: "An empty value or one over 412 bytes shows an error box.",
            title: "Value that does not fit",
            tsx: include_str!("../../../../examples/qr_code/value_that_does_not_fit.tsx"),
            view: |_, cx| stateless(value_that_does_not_fit::example, cx),
        },
    ],
    instead: &[
        ("PixPayment", "A Pix charge, with amount, copy button and state."),
        ("CodeBlock", "Text the user reads or copies."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "qr_code",
    playground: Some(playground::view),
    summary: "A QR code of a text, always dark on white so scanners can read it in both themes.",
};
