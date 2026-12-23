mod playground;
#[path = "../../../../examples/progress/quota_tones.rs"]
mod quota_tones;
#[path = "../../../../examples/progress/unknown_length.rs"]
mod unknown_length;
#[path = "../../../../examples/progress/with_the_number.rs"]
mod with_the_number;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Progress",
        note: "Made with Progress::new(id).",
        rows: &[
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Names what is in progress for screen readers.",
            ),
            api(
                "tone",
                &["Tone"],
                Some("Tone::Neutral"),
                "Success, Warning and Danger colour the bar. Neutral and Info keep it primary.",
            ),
            api(
                "value",
                &["f32"],
                None,
                "Percent from 0 to 100, clamped. Without it the bar is indeterminate.",
            ),
        ],
    }],
    donts: &[
        "Use it for short waits. Use Spinner.",
        "Colour it just to decorate.",
    ],
    dos: &["Show the number next to it when it matters."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/progress/with_the_number.rs"),
            text: "The bar does not print its value. Write it next to the bar.",
            title: "With the number",
            tsx: include_str!("../../../../examples/progress/with_the_number.tsx"),
            view: |_, cx| stateless(with_the_number::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/progress/quota_tones.rs"),
            text: "Success, warning and danger show how close a limit is.",
            title: "Quota tones",
            tsx: include_str!("../../../../examples/progress/quota_tones.tsx"),
            view: |_, cx| stateless(quota_tones::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/progress/unknown_length.rs"),
            text: "Without a value the bar slides. With reduced motion it pulses in place.",
            title: "Unknown length",
            tsx: include_str!("../../../../examples/progress/unknown_length.tsx"),
            view: |_, cx| stateless(unknown_length::example, cx),
        },
    ],
    instead: &[
        ("Spinner", "A short wait."),
        ("Skeleton", "Content that is loading."),
        ("Meter", "A live level, such as audio."),
        ("Stepper", "A task with named steps."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "progress",
    playground: Some(playground::view),
    summary: "A thin bar for how far a task is. Without a value it shows that work goes on.",
};
