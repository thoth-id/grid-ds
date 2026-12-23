use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, Language, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["sm", "md", "lg"],
                &["empty", "filled", "locked", "disabled", "error"],
                cx,
                |row, col| {
                    let date = InputDate::new(("state", row * 3 + col))
                        .aria_label("Date")
                        .size([Size::Sm, Size::Md, Size::Lg][col])
                        .locale(Language::En)
                        .today(day(2026, 12, 18));
                    let date = match row {
                        1 => date.value(Some(day(2026, 12, 18))),
                        2 => date.value(Some(day(2026, 12, 18))).locked(true),
                        3 => date.value(Some(day(2026, 12, 18))).disabled(true),
                        4 => date.error("Pick a date."),
                        _ => date,
                    };

                    div().w(px(200.0)).child(date).into_any_element()
                },
            )
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        due: Some(day(2026, 12, 18)),
        start: None,
        review: None,
    })
    .into()
}

struct Page {
    due: Option<Date>,
    start: Option<Date>,
    review: Option<Date>,
}

fn day(year: i32, month: u8, day: u8) -> Date {
    Date { year, month, day }
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, Option<Date>),
) -> impl Fn(&Option<Date>, &mut Window, &mut App) + 'static {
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
        let today = day(2026, 6, 15);

        div()
            .flex()
            .gap(px(24.0))
            .child(
                column().child(
                    InputDate::new("due")
                        .label("Due date")
                        .locale(Language::En)
                        .today(today)
                        .default_open(true)
                        .value(self.due)
                        .on_value_change(on_change(page.clone(), |page, value| page.due = value)),
                ),
            )
            .child(
                column()
                    .child(
                        InputDate::new("start")
                            .label("Start date")
                            .hint("Within the fiscal year.")
                            .locale(Language::En)
                            .today(today)
                            .min(day(2026, 1, 1))
                            .max(day(2027, 3, 31))
                            .value(self.start)
                            .on_value_change(on_change(page.clone(), |page, value| page.start = value)),
                    )
                    .child(
                        InputDate::new("signed")
                            .label("Signed on")
                            .hint("Set by the contract.")
                            .locale(Language::En)
                            .locked(true)
                            .value(Some(day(2026, 11, 3))),
                    )
                    .child(
                        InputDate::new("review")
                            .label("Review")
                            .size(Size::Sm)
                            .locale(Language::En)
                            .today(today)
                            .error("Pick a date after today.")
                            .value(self.review)
                            .on_value_change(on_change(page, |page, value| page.review = value)),
                    )
                    .child(
                        InputDate::new("archived")
                            .label("Archived on")
                            .locale(Language::En)
                            .disabled(true)
                            .value(Some(day(2026, 5, 20))),
                    ),
            )
    }
}
