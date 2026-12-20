use super::calendar::language;
use super::schedule_event::ScheduleResource;
use super::schedule_grid::{Col, GridOptions, ScheduleGrid, day_head, grid_options};
use crate::core::schedule::{DateTime, format_day_long};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use gpui::{
    App, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce, Styled, Window, div, px,
};

/// The time grid of a week view for one day, with one column per resource, such as professionals,
/// rooms or chairs. Dragging an event sideways moves it to another resource.
///
/// An event shows in the column whose id is its `resource_id`; without resources there is one
/// column and every event shows. `on_slot_click`, `on_create` and `on_event_change` say which
/// column was used. The keyboard works as in [`WeekView`](super::week_view::WeekView), with Alt and
/// Left or Right moving an event to the previous or next resource.
#[derive(IntoElement)]
pub struct DayView {
    id: ElementId,
    options: GridOptions,
    resources: Vec<ScheduleResource>,
}

impl DayView {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            options: GridOptions::default(),
            resources: Vec::new(),
        }
    }

    /// One column per resource. Without it, one column.
    pub fn resources(mut self, resources: impl IntoIterator<Item = ScheduleResource>) -> Self {
        self.resources = resources.into_iter().collect();
        self
    }

    grid_options!();
}

impl RenderOnce for DayView {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let language = language(self.options.language, cx);
        let today = self.options.now.unwrap_or_else(DateTime::now_utc).date;
        let date = self.options.date.unwrap_or(today);
        let full = format_day_long(date, language);
        let colors = cx.theme().colors.clone();
        let cols: Vec<Col> = if self.resources.is_empty() {
            vec![Col {
                aria: full.into(),
                date,
                head: day_head(date, date == today, language, cx),
                key: date.to_string().into(),
                resource: None,
            }]
        } else {
            self.resources
                .iter()
                .map(|resource| Col {
                    aria: format!("{}, {full}", resource.name).into(),
                    date,
                    head: div()
                        .flex()
                        .flex_col()
                        .items_center()
                        .min_w_0()
                        .child(
                            div()
                                .max_w_full()
                                .overflow_hidden()
                                .text_ellipsis()
                                .whitespace_nowrap()
                                .font_weight(FontWeight::SEMIBOLD)
                                .child(resource.name.clone()),
                        )
                        .children(resource.sub.clone().map(|sub| {
                            div()
                                .max_w_full()
                                .overflow_hidden()
                                .text_ellipsis()
                                .whitespace_nowrap()
                                .text_color(colors.ink_muted)
                                .text_size(px(12.0))
                                .line_height(px(16.0))
                                .font_weight(FontWeight::NORMAL)
                                .child(sub)
                        }))
                        .into_any_element(),
                    key: resource.id.clone(),
                    resource: Some(resource.id.clone()),
                })
                .collect()
        };
        let label = self
            .options
            .label
            .clone()
            .unwrap_or_else(|| cx.text(Text::ScheduleDayLabel));

        ScheduleGrid {
            cols,
            id: self.id,
            label,
            options: self.options,
        }
    }
}
