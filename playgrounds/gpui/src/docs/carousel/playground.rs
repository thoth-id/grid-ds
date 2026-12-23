use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
    relative,
};
use grid_gpui::{Carousel, InputState};

const LABEL: &str = "Plans";
const PLANS: [&str; 4] = ["Free", "Pro", "Team", "Business"];
const WIDTHS: &[(&str, u8)] = &[("40%", 40), ("60%", 60), ("80%", 80), ("100%", 100)];
const DEFAULT_WIDTH: u8 = 80;

struct Playground {
    label: Entity<InputState>,
    slide_width: u8,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        slide_width: DEFAULT_WIDTH,
    })
    .into()
}

/// Returns the code of a carousel with these values, without the ones that are the default.
fn code(slide_width: u8, label: &str) -> String {
    let mut calls = String::new();
    let mut gpui = "use gpui::{ParentElement, div, prelude::*, px};".to_string();

    if !label.is_empty() {
        calls.push_str(&format!("\n    .label({label:?})"));
    }

    if slide_width != DEFAULT_WIDTH {
        calls.push_str(&format!(
            "\n    .slide_width(relative({:?}))",
            f32::from(slide_width) / 100.0
        ));
        gpui = "use gpui::{ParentElement, div, prelude::*, px, relative};".to_string();
    }

    let imports = playground::use_grid(&["Carousel"]);
    let plans = PLANS.map(|plan| format!("{plan:?}")).join(", ");

    format!(
        "{gpui}\n{imports}\n\nCarousel::new(\"plans\"){calls}\n    \
         .children(\n        [{plans}]\n            \
         .map(|plan| div().p(px(24.0)).child(plan)),\n    )"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let label = self.label.read(cx).value();
        let slide_width = self.slide_width;
        let carousel = Carousel::new("playground-carousel")
            .slide_width(relative(f32::from(slide_width) / 100.0))
            .when(!label.is_empty(), |carousel| carousel.label(label.clone()))
            .children(PLANS.map(|plan| div().p(px(24.0)).child(plan)));
        let props = vec![
            playground::select(
                "slide_width",
                WIDTHS,
                slide_width,
                |view: &mut Self, value| view.slide_width = value,
                cx,
            ),
            playground::text("label", &self.label, cx),
        ];
        let is_changed = slide_width != DEFAULT_WIDTH || label != LABEL;
        let source = code(slide_width, &label);

        playground::frame(
            "carousel-playground",
            div().w_full().max_w(px(560.0)).child(carousel),
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, window, cx| {
                view.slide_width = DEFAULT_WIDTH;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_default_width_and_an_empty_label_are_left_out_of_the_code() {
        let code = code(DEFAULT_WIDTH, "");

        assert!(code.starts_with("use gpui::{ParentElement, div, prelude::*, px};"));
        assert!(code.contains("use grid_gpui::Carousel;"));
        assert!(!code.contains(".label("));
        assert!(!code.contains(".slide_width("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(100, "Say \"hi\"");

        assert!(code.starts_with("use gpui::{ParentElement, div, prelude::*, px, relative};"));
        assert!(code.contains(".label(\"Say \\\"hi\\\"\")"));
        assert!(code.contains(".slide_width(relative(1.0))"));
    }
}
