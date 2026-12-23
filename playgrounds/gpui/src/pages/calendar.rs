use super::{row, still};
use gpui::{AnyView, App, AppContext, Context, Div, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ActiveTheme, Calendar, Date, Language, StyledExt, Weekday, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Options", view: options },
];

fn day(day: u8) -> Date {
    Date { year: 2026, month: 12, day }
}

fn block(caption: &'static str, child: Calendar, cx: &App) -> Div {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .child(
            div()
                .text_style(tokens::TEXT_CAPTION)
                .text_color(cx.theme().colors.ink_muted)
                .child(caption),
        )
        .child(child)
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let calendar = |id: &'static str| {
                Calendar::new(id)
                    .locale(Language::En)
                    .today(day(18))
                    .value(Some(day(18)))
            };

            row()
                .items_start()
                .child(block("Selected", calendar("selected"), cx))
                .child(block(
                    "Week starts on Monday",
                    calendar("monday").week_start(Weekday::Monday),
                    cx,
                ))
                .child(block(
                    "Min and max",
                    calendar("limits").min(day(10)).max(day(24)),
                    cx,
                ))
                .child(block("pt-BR", calendar("portuguese").locale(Language::PtBr), cx))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        value: Some(Date { year: 2026, month: 12, day: 18 }),
    })
    .into()
}

struct Page {
    value: Option<Date>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div().child(
            Calendar::new("calendar")
                .locale(Language::En)
                .today(Date { year: 2026, month: 12, day: 18 })
                .value(self.value)
                .on_value_change(move |date, _, cx| {
                    let date = *date;

                    page.update(cx, |page, cx| {
                        page.value = Some(date);
                        cx.notify();
                    });
                }),
        )
    }
}
