use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputTime, Size, Time, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        start: Some(time(14, 30)),
        end: None,
        reminder: None,
    })
    .into()
}

struct Page {
    start: Option<Time>,
    end: Option<Time>,
    reminder: Option<Time>,
}

fn time(hour: u8, minute: u8) -> Time {
    Time { hour, minute }
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, Option<Time>),
) -> impl Fn(&Option<Time>, &mut Window, &mut App) + 'static {
    move |value, _, cx| {
        let value = *value;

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
                    InputTime::new("start")
                        .label("Start time")
                        .hint("Business hours only, 08:00 to 18:00, in 15-minute steps.")
                        .step(15)
                        .min(time(8, 0))
                        .max(time(18, 0))
                        .default_open(true)
                        .value(self.start)
                        .on_value_change(on_change(page.clone(), |page, value| page.start = value)),
                ),
            )
            .child(
                column()
                    .child(
                        InputTime::new("end")
                            .label("End time")
                            .hint("Business hours only, 08:00 to 18:00.")
                            .min(time(8, 0))
                            .max(time(18, 0))
                            .value(self.end)
                            .on_value_change(on_change(page.clone(), |page, value| page.end = value)),
                    )
                    .child(
                        InputTime::new("opens")
                            .label("Opens at")
                            .locked(true)
                            .value(Some(time(9, 0))),
                    )
                    .child(
                        InputTime::new("reminder")
                            .label("Reminder")
                            .size(Size::Lg)
                            .suffix("before")
                            .value(self.reminder)
                            .on_value_change(on_change(page, |page, value| page.reminder = value)),
                    ),
            )
    }
}
