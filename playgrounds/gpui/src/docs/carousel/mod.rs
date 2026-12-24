#[path = "../../../../examples/carousel/one_slide_at_a_time.rs"]
mod one_slide_at_a_time;
#[path = "../../../../examples/carousel/plans.rs"]
mod plans;
mod playground;
#[path = "../../../../examples/carousel/testimonials.rs"]
mod testimonials;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Carousel",
            note: "Made with Carousel::new(id). A wheel or trackpad scroll does not snap to a slide.",
            rows: &[
                api("child", &["impl IntoElement"], None, "Adds a slide."),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Name of the carousel for screen readers.",
                ),
                api(
                    "slide_width",
                    &["impl Into<DefiniteLength>"],
                    Some("relative(0.8)"),
                    "Width of a slide, in pixels or as a share of the track.",
                ),
            ],
        },
    ],
    donts: &[
        "Move it on its own.",
        "Hide content people need.",
    ],
    dos: &[
        "Use it on Site pages for testimonials, plans and screenshots.",
        "Name it with a label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/carousel/plans.rs"),
            text: "Narrow slides show that there are more.",
            title: "Plans",
            tsx: include_str!("../../../../examples/carousel/plans.tsx"),
            view: |_, cx| stateless(plans::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/carousel/testimonials.rs"),
            text: "At the default width, 80%, the next slide peeks in.",
            title: "Testimonials",
            tsx: include_str!("../../../../examples/carousel/testimonials.tsx"),
            view: |_, cx| stateless(testimonials::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/carousel/one_slide_at_a_time.rs"),
            text: "A slide width of 100% shows one slide alone.",
            title: "One slide at a time",
            tsx: include_str!("../../../../examples/carousel/one_slide_at_a_time.tsx"),
            view: |_, cx| stateless(one_slide_at_a_time::example, cx),
        },
    ],
    instead: &[
        ("Group", "Cards that must all be seen, with GroupLayout::Grid."),
        ("Tabs", "Views the user picks by name."),
        ("List", "Many items of the same kind."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the track, then to the previous and next buttons."),
        key(&["Left"], "On the track, goes one slide back."),
        key(&["Right"], "On the track, goes one slide forward."),
        key(&["Enter", "Space"], "On a button, moves one slide."),
    ],
    mouse: &[],
    name: "carousel",
    playground: Some(playground::view),
    summary: "Row of slides that scrolls sideways one slide at a time, with joined previous and next buttons.",
};
