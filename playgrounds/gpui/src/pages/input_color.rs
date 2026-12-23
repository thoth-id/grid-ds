use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{InputColor, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["sm", "md", "lg"],
                &["default", "locked", "disabled", "error"],
                cx,
                |row, col| {
                    let color = InputColor::new(("state", row * 3 + col))
                        .aria_label("Colour")
                        .size([Size::Sm, Size::Md, Size::Lg][col])
                        .value("#1f5fbf");
                    let color = match row {
                        1 => color.locked(true),
                        2 => color.disabled(true),
                        3 => color.error("Invalid colour."),
                        _ => color,
                    };

                    div().w(px(200.0)).child(color).into_any_element()
                },
            )
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        label: "#1f5fbf".into(),
        accent: "#c62828".into(),
        chart: "#157030".into(),
    })
    .into()
}

struct Page {
    label: SharedString,
    accent: SharedString,
    chart: SharedString,
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, SharedString),
) -> impl Fn(&SharedString, &mut Window, &mut App) + 'static {
    move |value, _, cx| {
        let value = value.clone();

        page.update(cx, |page, cx| {
            set(page, value);
            cx.notify();
        });
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let column = || div().flex().flex_col().flex_none().w(px(300.0)).gap(tokens::SPACE_4);

        div()
            .flex()
            .gap(px(24.0))
            .child(
                column().child(
                    InputColor::new("label")
                        .label("Label colour")
                        .default_open(true)
                        .value(self.label.clone())
                        .on_value_change(on_change(page.clone(), |page, value| page.label = value)),
                ),
            )
            .child(
                column()
                    .child(
                        InputColor::new("accent")
                            .label("Accent")
                            .presets(["#c62828", "#9a4a00", "#157030", "#1f5fbf"])
                            .value(self.accent.clone())
                            .on_value_change(on_change(page.clone(), |page, value| page.accent = value)),
                    )
                    .child(
                        InputColor::new("brand")
                            .label("Brand colour")
                            .hint("Managed by the workspace.")
                            .locked(true)
                            .value("#6b3fa0"),
                    )
                    .child(
                        InputColor::new("chart")
                            .label("Chart line")
                            .size(Size::Sm)
                            .error("Too close to the background.")
                            .value(self.chart.clone())
                            .on_value_change(on_change(page, |page, value| page.chart = value)),
                    ),
            )
    }
}
