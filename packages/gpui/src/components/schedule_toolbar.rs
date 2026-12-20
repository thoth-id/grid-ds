use super::button::Button;
use super::calendar::language;
use super::group::Group;
use super::icon_button::IconButton;
use super::segmented_control::{SegmentedControl, SegmentedControlItem};
use crate::core::dates::{Date, Weekday};
use crate::core::schedule::{DateTime, ScheduleView};
use crate::icon_name::IconName;
use crate::shared::tabular;
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ElementId, FontWeight, IntoElement, RenderOnce, Role, Window, div, prelude::*, px,
};
use std::rc::Rc;

type DateHandler = Rc<dyn Fn(&Date, &mut Window, &mut App)>;
type ViewHandler = Rc<dyn Fn(&ScheduleView, &mut Window, &mut App)>;

/// The controls above a schedule: Today, previous and next, the title of the range shown and a
/// switch between Day, Week, Month and Agenda. It holds no state: the app keeps `view` and `date`
/// and shows the view that matches, with the same `date` in both.
#[derive(IntoElement)]
pub struct ScheduleToolbar {
    id: ElementId,
    agenda_days: u32,
    date: Option<Date>,
    language: Option<Language>,
    now: Option<DateTime>,
    on_date_change: Option<DateHandler>,
    on_view_change: Option<ViewHandler>,
    view: ScheduleView,
    views: Vec<ScheduleView>,
    week_start: Weekday,
}

impl ScheduleToolbar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            agenda_days: 14,
            date: None,
            language: None,
            now: None,
            on_date_change: None,
            on_view_change: None,
            view: ScheduleView::default(),
            views: ScheduleView::ALL.to_vec(),
            week_start: Weekday::default(),
        }
    }

    /// Days an agenda page covers, for the title and for previous and next. Default 14.
    pub fn agenda_days(mut self, agenda_days: u32) -> Self {
        self.agenda_days = agenda_days;
        self
    }

    /// Any day inside the range shown; for an agenda, its first day. Default: `now`.
    pub fn date(mut self, date: Date) -> Self {
        self.date = Some(date);
        self
    }

    /// Sets the language of the title. Default: the language of the app texts.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Sets what Today goes to. The standard library has no local time, so the app gives it;
    /// without it the UTC time is used. Only the day matters here.
    pub fn now(mut self, now: DateTime) -> Self {
        self.now = Some(now);
        self
    }

    /// Runs with the day to show: a day, a week, a month or `agenda_days` away, or today.
    pub fn on_date_change(
        mut self,
        handler: impl Fn(&Date, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_date_change = Some(Rc::new(handler));
        self
    }

    pub fn on_view_change(
        mut self,
        handler: impl Fn(&ScheduleView, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_view_change = Some(Rc::new(handler));
        self
    }

    /// Default `Week`.
    pub fn view(mut self, view: ScheduleView) -> Self {
        self.view = view;
        self
    }

    /// Sets the views in the switch. Default all four.
    pub fn views(mut self, views: impl IntoIterator<Item = ScheduleView>) -> Self {
        self.views = views.into_iter().collect();
        self
    }

    /// Sets the first day of the week, for the title of a week. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }
}

fn view_name(view: ScheduleView) -> &'static str {
    match view {
        ScheduleView::Day => "day",
        ScheduleView::Week => "week",
        ScheduleView::Month => "month",
        ScheduleView::Agenda => "agenda",
    }
}

impl RenderOnce for ScheduleToolbar {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let today = self.now.unwrap_or_else(DateTime::now_utc).date;
        let day = self.date.unwrap_or(today);
        let language = language(self.language, cx);
        let theme = cx.theme();
        let size = theme.density.text_size() + px(2.0);
        let title = self
            .view
            .title(day, self.week_start, self.agenda_days, language);
        let go = |date: Date| {
            let handler = self.on_date_change.clone();

            move |_: &gpui::ClickEvent, window: &mut Window, cx: &mut App| {
                if let Some(handler) = &handler {
                    handler(&date, window, cx);
                }
            }
        };
        let (view, agenda_days) = (self.view, self.agenda_days);
        let items = self.views.iter().map(|&item| {
            let text = match item {
                ScheduleView::Day => Text::ScheduleDay,
                ScheduleView::Week => Text::ScheduleWeek,
                ScheduleView::Month => Text::ScheduleMonth,
                ScheduleView::Agenda => Text::ScheduleAgenda,
            };

            SegmentedControlItem::new(view_name(item), cx.text(text))
        });
        let views = self.views.clone();
        let on_view_change = self.on_view_change.clone();

        div()
            .id(self.id.clone())
            .flex()
            .flex_wrap()
            .items_center()
            .gap_x(tokens::SPACE_4)
            .gap_y(tokens::SPACE_3)
            .child(
                Group::new((self.id.clone(), "navigation"))
                    .label(cx.text(Text::ScheduleToolbar))
                    .child(
                        Button::new((self.id.clone(), "today"), cx.text(Text::ScheduleToday))
                            .on_click(go(today)),
                    )
                    .child(
                        IconButton::new(
                            (self.id.clone(), "previous"),
                            cx.text(Text::SchedulePrevious),
                            IconName::ArrowLeft,
                        )
                        .on_click(go(view.moved(day, -1, agenda_days))),
                    )
                    .child(
                        IconButton::new(
                            (self.id.clone(), "next"),
                            cx.text(Text::ScheduleNext),
                            IconName::ArrowRight,
                        )
                        .on_click(go(view.moved(day, 1, agenda_days))),
                    ),
            )
            .child(
                div()
                    .id((self.id.clone(), "title"))
                    .role(Role::Heading)
                    .aria_level(2)
                    .flex_grow(1.0)
                    .flex_shrink(1.0)
                    .flex_basis(px(200.0))
                    .min_w_0()
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::SEMIBOLD)
                    .font_features(tabular())
                    .text_size(size)
                    .line_height(px(24.0))
                    .child(title),
            )
            .child(
                SegmentedControl::new((self.id, "view"))
                    .label(cx.text(Text::ScheduleView))
                    .items(items)
                    .value(view_name(view))
                    .on_value_change(move |value, window, cx| {
                        let chosen = views
                            .iter()
                            .find(|&&item| view_name(item) == value.as_ref());

                        if let (Some(&chosen), Some(handler)) = (chosen, &on_view_change) {
                            handler(&chosen, window, cx);
                        }
                    }),
            )
    }
}
