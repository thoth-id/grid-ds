use super::calendar::{Calendar, language};
use super::input::{Options, input_affixes, input_options};
use super::open::{OpenProps, open_api};
use super::picker::{Face, Handler, OPEN_KEYS, Panel, Picker, anchorage, panel_box};
use crate::core::dates::{Date, Weekday, format_short};
use crate::icon_name::IconName;
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use gpui::{
    App, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, Window, prelude::*, px,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Option<Date>, &mut Window, &mut App)>;

/// A date field that opens a month grid. Down, Enter or Space opens it; the arrows move a day or
/// a week, Page Up and Page Down a month, Home and End the week, Enter picks and Esc closes.
/// The clear button, or Delete or Backspace on the field, empties it.
#[derive(IntoElement)]
pub struct InputDate {
    id: ElementId,
    language: Option<Language>,
    max: Option<Date>,
    min: Option<Date>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    today: Option<Date>,
    value: Option<Date>,
    week_start: Weekday,
}

impl InputDate {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            language: None,
            max: None,
            min: None,
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            today: None,
            value: None,
            week_start: Weekday::default(),
        }
    }

    /// The language of the date and of the month and weekday names. Default: the language of
    /// the app texts.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    /// Days after it cannot be picked.
    pub fn max(mut self, max: Date) -> Self {
        self.max = Some(max);
        self
    }

    /// Days before it cannot be picked.
    pub fn min(mut self, min: Date) -> Self {
        self.min = Some(min);
        self
    }

    /// Runs with the day picked, and with `None` when the field is cleared.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Option<Date>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The day marked as today. The standard library has no local date, so the app gives it;
    /// without it the UTC date is used.
    pub fn today(mut self, today: Date) -> Self {
        self.today = Some(today);
        self
    }

    pub fn value(mut self, value: Option<Date>) -> Self {
        self.value = value;
        self
    }

    /// The first column of the grid. Default Sunday.
    pub fn week_start(mut self, week_start: Weekday) -> Self {
        self.week_start = week_start;
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
}

impl RenderOnce for InputDate {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let anchorage = anchorage(&self.id, window, cx);
        let language = language(self.language, cx);
        let placeholder = self
            .options
            .placeholder
            .clone()
            .unwrap_or_else(|| cx.text(Text::DatePickerPlaceholder));
        let face = match self.value {
            Some(date) => Face::Tabular(format_short(date, language).into()),
            None => Face::Placeholder(placeholder),
        };
        let frozen = self.options.disabled || self.options.locked;
        let report = {
            let on_change = self.on_value_change.clone();

            Rc::new(move |value: Option<Date>, window: &mut Window, cx: &mut App| {
                if let Some(on_change) = &on_change {
                    on_change(&value, window, cx);
                }
            })
        };
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let grid_focus = window
                .use_keyed_state((self.id.clone(), "grid-focus"), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone();
            let pick = {
                let (layer, report) = (layer.clone(), report.clone());

                move |date: &Date, window: &mut Window, cx: &mut App| {
                    layer.set(false, window, cx);
                    report(Some(*date), window, cx);
                }
            };
            let close: Handler = {
                let layer = layer.clone();

                Rc::new(move |window, cx| layer.set(false, window, cx))
            };
            let tab_layer = layer.clone();
            let mut calendar = Calendar::new((self.id.clone(), "calendar"))
                .bordered(false)
                .grid_focus(&grid_focus)
                .locale(language)
                .on_escape(close)
                .on_value_change(pick)
                .value(self.value)
                .week_start(self.week_start);

            if let Some(today) = self.today {
                calendar = calendar.today(today);
            }

            if let Some(min) = self.min {
                calendar = calendar.min(min);
            }

            if let Some(max) = self.max {
                calendar = calendar.max(max);
            }

            let element = panel_box(&anchorage, &layer, cx)
                .min_w(px(0.0))
                .id((self.id.clone(), "panel"))
                .on_key_down(move |event, window, cx| {
                    if event.keystroke.key == "tab" {
                        tab_layer.set(false, window, cx);
                    }
                })
                .child(calendar)
                .into_any_element();

            Panel {
                element,
                focus: Some(grid_focus),
                start: None,
            }
        });
        let clear: Option<Handler> = self.value.map(|_| {
            let report = report.clone();

            Rc::new(move |window: &mut Window, cx: &mut App| report(None, window, cx)) as Handler
        });

        Picker {
            anchorage,
            aria_label: self
                .options
                .label
                .clone()
                .or(self.options.aria_label.clone())
                .unwrap_or_else(|| cx.text(Text::DatePickerLabel)),
            clear,
            face,
            focus,
            icon: IconName::CalendarToday,
            id: self.id,
            layer,
            open_keys: OPEN_KEYS,
            options: self.options,
            panel,
        }
        .render(window, cx)
    }
}
