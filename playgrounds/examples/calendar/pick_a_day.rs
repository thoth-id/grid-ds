use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Calendar, Date, tokens};

struct PickADay {
    day: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickADay {
        day: Date::new(2026, 12, 18),
    })
    .into()
}

impl Render for PickADay {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let chosen = self
            .day
            .map_or_else(|| "none".to_string(), |day| day.to_string());

        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_4)
            .child(
                Calendar::new("day")
                    .value(self.day)
                    .on_value_change(cx.listener(|view, value: &Date, _, cx| {
                        view.day = Some(*value);
                        cx.notify();
                    })),
            )
            .child(format!("Chosen: {chosen}"))
    }
}
