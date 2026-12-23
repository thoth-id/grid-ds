#[path = "../../../../examples/input_color/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_color/pick_a_colour.rs"]
mod pick_a_colour;
mod playground;
#[path = "../../../../examples/input_color/your_own_swatches.rs"]
mod your_own_swatches;

use super::{ApiPart, Doc, Example, api, field_rows, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "InputColor",
        note: "Made with InputColor::new(id). The app owns the value.",
        rows: &[
            field_rows::ARIA_LABEL,
            field_rows::DEFAULT_OPEN,
            field_rows::DISABLED,
            field_rows::ERROR,
            field_rows::HANDLE,
            field_rows::HINT,
            field_rows::LABEL,
            field_rows::LOCKED,
            field_rows::ON_CLOSE,
            field_rows::ON_OPEN,
            api(
                "on_value_change",
                &["Fn(&SharedString, &mut Window, &mut App)"],
                None,
                "Runs with the lower case hex while dragging, typing or picking a swatch.",
            ),
            field_rows::OPEN,
            field_rows::PREFIX,
            api(
                "presets",
                &["impl IntoIterator<Item = impl Into<SharedString>>"],
                None,
                "Swatches under the hue bar, as #rrggbb. Eight fit one row.",
            ),
            field_rows::REQUIRED,
            field_rows::SIZE,
            field_rows::SUFFIX,
            api(
                "value",
                &["impl Into<SharedString>"],
                Some("#111111"),
                "The colour, as #rrggbb.",
            ),
        ],
    }],
    donts: &["Let people recolour the interface itself; Grid stays neutral."],
    dos: &[
        "Use it for colours of user content, such as labels, tags and charts.",
        "Name it with label or aria_label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_color/pick_a_colour.rs"),
            text: "The popover has a colour area, a hue bar, swatches and a hex field.",
            title: "Pick a colour",
            tsx: include_str!("../../../../examples/input_color/pick_a_colour.tsx"),
            view: pick_a_colour::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_color/your_own_swatches.rs"),
            text: "presets replaces the swatches, and the value is yours to keep.",
            title: "Your own swatches",
            tsx: include_str!("../../../../examples/input_color/your_own_swatches.tsx"),
            view: your_own_swatches::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_color/error_locked_and_disabled.rs"),
            text: "A locked field keeps focus, but does not open.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_color/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputSelect", "A few named colours."),
        (
            "InputRadio",
            "A short list of choices that are all visible.",
        ),
    ],
    keyboard: &[
        key(&["Enter", "Space", "Down"], "Opens the popover from the field."),
        key(&["Left", "Right"], "Changes the saturation in the area, or the hue on the bar."),
        key(&["Up", "Down"], "Changes the brightness in the area, or the hue on the bar."),
        key(
            &["Shift+Left", "Shift+Right", "Shift+Up", "Shift+Down"],
            "Moves ten steps at a time.",
        ),
        key(&["Tab"], "Moves between the area, the hue bar, the swatches and the hex field."),
        key(&["Enter", "Space"], "Picks the focused swatch."),
        key(&["Esc"], "Closes the popover."),
    ],
    mouse: &[
        mouse(&["Click", "Drag"], "", "Picks the colour in the area, or the hue on the bar."),
    ],
    name: "input_color",
    playground: Some(playground::view),
    summary: "A colour field with a saturation and brightness area, a hue bar, swatches and a hex \
              input.",
};
