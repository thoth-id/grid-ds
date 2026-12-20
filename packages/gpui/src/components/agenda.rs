use super::Tone;
use super::badge::Badge;
use super::button::Button;
use super::calendar::language;
use super::schedule_event::{ScheduleEvent, ScheduleResource};
use crate::core::dates::Date;
use crate::core::schedule::{Span, agenda_days, agenda_order, format_day_short, format_span};
use crate::shared::{Fade, raised_ring, tabular};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px, transparent_black,
};
use std::rc::Rc;

type LoadHandler = Rc<dyn Fn(&mut Window, &mut App)>;
type SelectHandler = Rc<dyn Fn(&ScheduleEvent, &mut Window, &mut App)>;

/// The width of a window below which the time of an agenda row sits above its title.
const NARROW: f32 = 520.0;

/// A list of events grouped by day, each row with its time, title, place and a status badge. Days
/// without events are skipped. A multi-day event is listed on its first day.
///
/// Without `date` everything is listed. `page_size` events show first and each "Load more" adds as
/// many, and also calls `on_load_more`, for loading more from a server.
#[derive(IntoElement)]
pub struct Agenda {
    id: ElementId,
    date: Option<Date>,
    days: Option<u32>,
    events: Vec<ScheduleEvent>,
    label: Option<SharedString>,
    language: Option<Language>,
    on_load_more: Option<LoadHandler>,
    on_select: Option<SelectHandler>,
    page_size: usize,
    resources: Vec<ScheduleResource>,
}

impl Agenda {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            date: None,
            days: None,
            events: Vec::new(),
            label: None,
            language: None,
            on_load_more: None,
            on_select: None,
            page_size: 8,
            resources: Vec::new(),
        }
    }

    /// Only list events from this day on.
    pub fn date(mut self, date: Date) -> Self {
        self.date = Some(date);
        self
    }

    /// With `date`, only list this many days.
    pub fn days(mut self, days: u32) -> Self {
        self.days = Some(days);
        self
    }

    pub fn events(mut self, events: impl IntoIterator<Item = ScheduleEvent>) -> Self {
        self.events = events.into_iter().collect();
        self
    }

    /// Names the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the language of dates and times. Default: the language of the app texts.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    pub fn on_load_more(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_load_more = Some(Rc::new(handler));
        self
    }

    /// Turns the rows into buttons.
    pub fn on_select(
        mut self,
        handler: impl Fn(&ScheduleEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Events shown first and added by each "Load more". Default 8.
    pub fn page_size(mut self, page_size: usize) -> Self {
        self.page_size = page_size;
        self
    }

    /// Names for `resource_id`, shown with `location` under the title.
    pub fn resources(mut self, resources: impl IntoIterator<Item = ScheduleResource>) -> Self {
        self.resources = resources.into_iter().collect();
        self
    }
}

impl RenderOnce for Agenda {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let language = language(self.language, cx);
        let spans: Vec<Span> = self.events.iter().map(ScheduleEvent::span).collect();
        let limit = window.use_keyed_state((self.id.clone(), "limit"), cx, |_, _| self.page_size);
        let order = agenda_order(&spans, self.date, self.days);
        let shown = &order[..order.len().min(*limit.read(cx))];
        let groups = agenda_days(&spans, shown);
        let has_more = order.len() > shown.len();
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let size = theme.density.text_size();
        let is_narrow = window.viewport_size().width <= px(NARROW);
        let step = self.page_size;

        let sections: Vec<AnyElement> = groups
            .iter()
            .enumerate()
            .map(|(group_index, (day, indexes))| {
                let rows = indexes.iter().enumerate().map(|(row_index, &index)| {
                    let event = &self.events[index];
                    let time = if spans[index].all_day {
                        cx.text(Text::ScheduleAllDay).to_string()
                    } else {
                        format_span(&spans[index], language)
                    };
                    let resource = event
                        .resource_id
                        .as_ref()
                        .and_then(|id| self.resources.iter().find(|resource| &resource.id == id));
                    let subtitle = [
                        event.location.clone(),
                        resource.map(|resource| resource.name.clone()),
                    ]
                    .into_iter()
                    .flatten()
                    .map(|part| part.to_string())
                    .collect::<Vec<_>>()
                    .join(", ");
                    let status = event.status_text(true, cx).unwrap_or_default();
                    let is_cancelled = event.tone == Tone::Danger;
                    let key = (self.id.clone(), format!("row-{index}"));
                    let focus = window
                        .use_keyed_state(key.clone(), cx, |_, cx| cx.focus_handle())
                        .read(cx)
                        .clone();
                    let shows_focus =
                        focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                    let (select, owned) = (self.on_select.clone(), event.clone());
                    let fade = Fade::new(key.clone(), window, cx);

                    div()
                        .id(key)
                        .relative()
                        .flex()
                        .flex_wrap()
                        .items_center()
                        .gap(tokens::SPACE_4)
                        .w_full()
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_3)
                        .when(row_index > 0, |row| {
                            row.border_t_1().border_color(colors.line)
                        })
                        .when(select.is_some(), |row| {
                            fade.track(row)
                                .role(Role::Button)
                                .aria_label(format!("{}, {time}, {status}", event.title))
                                .track_focus(&focus.tab_stop(true))
                                .cursor_pointer()
                                .bg(fade.color([
                                    transparent_black(),
                                    colors.surface_hover,
                                    colors.surface_hover,
                                ]))
                        })
                        .when_some(select, |row, select| {
                            row.on_click(move |_, window, cx| select(&owned, window, cx))
                        })
                        .when(shows_focus, |row| {
                            row.child(raised_ring(
                                div()
                                    .absolute()
                                    .inset_0()
                                    .border_2()
                                    .border_color(colors.focus),
                            ))
                        })
                        .child(
                            div()
                                .flex_none()
                                .when(is_narrow, |cell| cell.w_full())
                                .when(!is_narrow, |cell| {
                                    cell.w(px(136.0)).min_w(px(96.0)).flex_shrink(1.0)
                                })
                                .text_color(colors.ink_muted)
                                .font_family(tokens::FONT_MONO)
                                .font_features(tabular())
                                .text_size(size - px(1.0))
                                .line_height(px(20.0))
                                .child(time),
                        )
                        .child(
                            div()
                                .flex()
                                .flex_col()
                                .flex_1()
                                .min_w_0()
                                .child(
                                    div()
                                        .overflow_hidden()
                                        .text_ellipsis()
                                        .whitespace_nowrap()
                                        .font_weight(FontWeight::MEDIUM)
                                        .when(is_cancelled, |title| {
                                            title.text_color(colors.ink_muted).line_through()
                                        })
                                        .child(event.title.clone()),
                                )
                                .when(!subtitle.is_empty(), |main| {
                                    main.child(
                                        div()
                                            .text_color(colors.ink_muted)
                                            .text_size(size - px(2.0))
                                            .line_height(px(16.0))
                                            .child(subtitle),
                                    )
                                }),
                        )
                        .child(Badge::new(status).tone(event.tone))
                });

                div()
                    .when(group_index > 0, |group| {
                        group.border_t_1().border_color(colors.line)
                    })
                    .child(
                        div()
                            .id((self.id.clone(), format!("day-{day}")))
                            .role(Role::Heading)
                            .aria_level(3)
                            .px(tokens::SPACE_4)
                            .py(tokens::SPACE_2)
                            .border_b_1()
                            .border_color(colors.line)
                            .bg(colors.surface)
                            .font_weight(FontWeight::SEMIBOLD)
                            .child(format_day_short(*day, language)),
                    )
                    .child(div().flex().flex_col().children(rows))
                    .into_any_element()
            })
            .collect();

        let load_more = {
            let (limit, on_load_more) = (limit.clone(), self.on_load_more.clone());

            move |_: &gpui::ClickEvent, window: &mut Window, cx: &mut App| {
                limit.update(cx, |limit, _| *limit += step);

                if let Some(on_load_more) = &on_load_more {
                    on_load_more(window, cx);
                }
            }
        };

        div()
            .id(self.id.clone())
            .role(Role::Region)
            .aria_label(
                self.label
                    .unwrap_or_else(|| cx.text(Text::ScheduleAgendaLabel)),
            )
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(size)
            .line_height(px(20.0))
            .children(sections)
            .when(order.is_empty(), |agenda| {
                agenda.child(
                    div()
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_8)
                        .text_center()
                        .text_color(colors.ink_muted)
                        .child(cx.text(Text::ScheduleEmpty)),
                )
            })
            .when(has_more, |agenda| {
                agenda.child(
                    div()
                        .flex()
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_3)
                        .border_t_1()
                        .border_color(colors.line)
                        .bg(colors.surface)
                        .child(
                            Button::new((self.id.clone(), "more"), cx.text(Text::ScheduleLoadMore))
                                .on_click(load_more),
                        ),
                )
            })
    }
}
