use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Badge, Card, CardContent, CardGrid, CardHeader, CardTitle, Tone};

const METRICS: [(&str, &str, Option<(&str, Tone)>); 4] = [
    ("Revenue", "R$ 48.2k", None),
    ("Customers", "1,284", None),
    ("Churn", "2.1%", Some(("+0.4%", Tone::Danger))),
    ("Open tickets", "37", Some(("-12", Tone::Success))),
];
const MIN_WIDTHS: &[(&str, u16)] = &[("130", 130), ("200", 200), ("280", 280)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    badges: bool,
    min_width: u16,
}

const INITIAL: Values = Values {
    badges: true,
    min_width: 200,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a grid with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.badges {
        names.push("Badge");
    }

    names.extend(["Card", "CardContent", "CardGrid", "CardHeader", "CardTitle"]);

    if values.badges {
        names.push("Tone");
    }

    if values.min_width != INITIAL.min_width {
        calls.push_str(&format!("\n    .min_width(px({}.0))", values.min_width));
    }

    for (title, value, badge) in METRICS {
        let header = match badge.filter(|_| values.badges) {
            Some((text, tone)) => format!(
                "\n            .child(\n                CardHeader::new()\n                    \
                 .child(CardTitle::new({title:?}))\n                    \
                 .actions(Badge::new({text:?}).tone(Tone::{tone:?})),\n            )"
            ),
            None => format!(
                "\n            .child(CardHeader::new().child(CardTitle::new({title:?})))"
            ),
        };

        calls.push_str(&format!(
            "\n    .child(\n        Card::new(){header}\n            \
             .child(CardContent::new().child({value:?})),\n    )"
        ));
    }

    let imports = playground::use_grid(&names);
    let gpui = if values.min_width == INITIAL.min_width {
        "use gpui::ParentElement;"
    } else {
        "use gpui::{ParentElement, px};"
    };

    format!("{gpui}\n{imports}\n\nCardGrid::new(\"metrics\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut grid = CardGrid::new("playground-card-grid").min_width(px(values.min_width.into()));

        for (title, value, badge) in METRICS {
            let header = CardHeader::new().child(CardTitle::new(title));
            let header = match badge.filter(|_| values.badges) {
                Some((text, tone)) => header.actions(Badge::new(text).tone(tone)),
                None => header,
            };

            grid = grid.child(
                Card::new()
                    .child(header)
                    .child(CardContent::new().child(value)),
            );
        }

        let props = vec![playground::segmented(
            "min_width",
            MIN_WIDTHS,
            values.min_width,
            |view: &mut Self, value| view.values.min_width = value,
            cx,
        )];
        let content = vec![playground::switch(
            "badges",
            values.badges,
            false,
            |view: &mut Self, value| view.values.badges = value,
            cx,
        )];

        playground::frame(
            "card-grid-playground",
            div().w_full().child(grid),
            props,
            content,
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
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

        assert!(code.starts_with("use gpui::ParentElement;"));
        assert!(!code.contains(".min_width("));
    }

    #[test]
    fn switched_off_badges_are_not_imported() {
        let values = Values {
            badges: false,
            min_width: 280,
        };

        let code = code(&values);

        assert!(code.contains(".min_width(px(280.0))"));
        assert!(!code.contains("Badge"));
        assert!(!code.contains("Tone"));
    }
}
