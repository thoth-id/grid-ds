use super::Tone;
use super::button::Button;
use super::segmented_control::{SegmentedControl, SegmentedControlItem};
use crate::core::logs::{LogFilter, format_clock};
use crate::icon_name::IconName;
use crate::shared::{after_draw, focus_ring, settling_scrollbar};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FocusHandle, FollowMode, FontWeight, IntoElement, ListAlignment,
    ListOffset, ListState, Pixels, RenderOnce, Role, SharedString, Window, div, list, prelude::*,
    px,
};
use std::cell::Cell;
use std::rc::Rc;

type FilterHandler = Rc<dyn Fn(LogFilter, &mut Window, &mut App)>;
type FollowHandler = Rc<dyn Fn(bool, &mut Window, &mut App)>;

/// How many lines the arrow keys scroll by.
const ARROW_STEP: Pixels = px(40.0);

/// A line of a [`LogView`].
#[derive(Clone, Debug)]
pub struct LogEntry {
    id: SharedString,
    level: Option<SharedString>,
    text: SharedString,
    time: Option<SharedString>,
    tone: Tone,
}

impl LogEntry {
    /// `id` must be unique in the log: it is how new lines are counted.
    pub fn new(id: impl Into<SharedString>, text: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            level: None,
            text: text.into(),
            time: None,
            tone: Tone::Neutral,
        }
    }

    /// Sets the label of the level column, such as `WARN`. Without it the label comes from the
    /// tone, and a `Neutral` entry shows none.
    pub fn level(mut self, level: impl Into<SharedString>) -> Self {
        self.level = Some(level.into());
        self
    }

    /// Sets the time as `HH:MM:SS`, from the seconds since midnight in the time zone of the app.
    pub fn clock(self, seconds: u32) -> Self {
        self.time(format_clock(seconds))
    }

    /// Shown in Mono, as written.
    pub fn time(mut self, time: impl Into<SharedString>) -> Self {
        self.time = Some(time.into());
        self
    }

    /// `Warning` and `Danger` also tint the row. Default `Neutral`.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

struct State {
    filter: LogFilter,
    following: Rc<Cell<bool>>,
    last_filter: LogFilter,
    last_id: Option<SharedString>,
    list: ListState,
    seen_last: Option<SharedString>,
}

/// A read-only stream of log lines: monospace text that wraps, a time and a level column, and
/// warning and error rows tinted by state. Only the lines in view are drawn, so it stays fast with
/// thousands of lines. Keep the last few thousand in the app and drop the oldest.
///
/// With `follow` (the default) the view stays on the newest line while the reader is at the
/// bottom. After scrolling up it stays put, and a "N new, go to end" button counts the lines
/// added since. The log is a tab stop: the arrow keys, Page Up, Page Down, Home and End scroll it.
#[derive(IntoElement)]
pub struct LogView {
    id: ElementId,
    entries: Rc<[LogEntry]>,
    filter: Option<LogFilter>,
    follow: bool,
    height: Pixels,
    label: Option<SharedString>,
    on_filter_change: Option<FilterHandler>,
    on_follow_change: Option<FollowHandler>,
    show_filter: bool,
    show_time: Option<bool>,
}

impl LogView {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            entries: Rc::from([]),
            filter: None,
            follow: true,
            height: px(320.0),
            label: None,
            on_filter_change: None,
            on_follow_change: None,
            show_filter: false,
            show_time: None,
        }
    }

    /// Pass an `Rc<[LogEntry]>` that the app keeps to avoid copying the lines on each frame.
    pub fn entries(mut self, entries: impl Into<Rc<[LogEntry]>>) -> Self {
        self.entries = entries.into();
        self
    }

    /// Sets the filter, when the app owns it. Pair it with `on_filter_change`.
    pub fn filter(mut self, filter: LogFilter) -> Self {
        self.filter = Some(filter);
        self
    }

    /// Sticks to the newest line unless the reader scrolled up. Default true. With `false` the view
    /// never scrolls by itself and shows no button.
    pub fn follow(mut self, follow: bool) -> Self {
        self.follow = follow;
        self
    }

    /// Sets the height of the whole view. Default 320px.
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }

    /// Names the log for screen readers. Default "Log".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_filter_change(
        mut self,
        handler: impl Fn(LogFilter, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_filter_change = Some(Rc::new(handler));
        self
    }

    /// Called when the view stops or resumes following the newest line, such as to show a live
    /// indicator.
    pub fn on_follow_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_follow_change = Some(Rc::new(handler));
        self
    }

    /// Shows the level filter above the log: all, warnings and errors, or errors only.
    pub fn show_filter(mut self, show_filter: bool) -> Self {
        self.show_filter = show_filter;
        self
    }

    /// Default: true when any entry has a time.
    pub fn show_time(mut self, show_time: bool) -> Self {
        self.show_time = Some(show_time);
        self
    }
}

fn level_text(entry: &LogEntry, cx: &App) -> Option<SharedString> {
    if let Some(level) = &entry.level {
        return Some(level.clone());
    }

    match entry.tone {
        Tone::Neutral => None,
        Tone::Info => Some(cx.text(Text::LogViewLevelInfo)),
        Tone::Success => Some(cx.text(Text::LogViewLevelSuccess)),
        Tone::Warning => Some(cx.text(Text::LogViewLevelWarning)),
        Tone::Danger => Some(cx.text(Text::LogViewLevelDanger)),
    }
}

fn filter_value(filter: LogFilter) -> &'static str {
    match filter {
        LogFilter::All => "all",
        LogFilter::Warning => "warning",
        LogFilter::Danger => "danger",
    }
}

fn filter_of(value: &str) -> LogFilter {
    match value {
        "warning" => LogFilter::Warning,
        "danger" => LogFilter::Danger,
        _ => LogFilter::All,
    }
}

/// Returns the width of a column of `chars` characters of `size`, with the side padding of its
/// cells.
fn column_width(chars: usize, size: Pixels) -> Pixels {
    size * (0.6 * chars as f32) + tokens::SPACE_3 * 2.0
}

impl RenderOnce for LogView {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let follow = self.follow;
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| {
            let list = ListState::new(0, ListAlignment::Top, px(400.0));

            if follow {
                list.set_follow_mode(FollowMode::Tail);
            }

            State {
                filter: LogFilter::All,
                following: Rc::new(Cell::new(follow)),
                last_filter: LogFilter::All,
                last_id: None,
                list,
                seen_last: None,
            }
        });
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let filter = self.filter.unwrap_or(state.read(cx).filter);
        let visible: Rc<Vec<usize>> = Rc::new(
            self.entries
                .iter()
                .enumerate()
                .filter(|(_, entry)| filter.keeps(entry.tone))
                .map(|(index, _)| index)
                .collect(),
        );
        let last_id = visible.last().map(|&index| self.entries[index].id.clone());
        let list_state = state.read(cx).list.clone();
        let list_focus = focus.clone();

        let new_count = state.update(cx, |state, _| {
            let known = state.list.item_count();
            let count = visible.len();

            if state.last_filter != filter {
                state.last_filter = filter;
                state.list.reset(count);
                state.seen_last = None;

                if follow {
                    state.list.set_follow_mode(FollowMode::Tail);
                }
            } else if count > known {
                state.list.splice(known..known, count - known);
            } else if count < known {
                state.list.splice(count..known, 0);
            }

            if follow && state.list.is_following_tail() {
                state.seen_last = None;
                state.last_id = last_id.clone();

                return 0;
            }

            if !follow {
                return 0;
            }

            let seen = state
                .seen_last
                .get_or_insert_with(|| state.last_id.clone().unwrap_or_default());

            visible
                .iter()
                .rev()
                .take_while(|&&index| self.entries[index].id != *seen)
                .count()
        });

        let report: Rc<dyn Fn(bool, &mut Window, &mut App)> = {
            let (following, on_follow) = (
                state.read(cx).following.clone(),
                self.on_follow_change.clone(),
            );

            Rc::new(move |now, window, cx| {
                if now != following.get() {
                    following.set(now);
                    window.refresh();

                    if let Some(handler) = &on_follow {
                        handler(now, window, cx);
                    }
                }
            })
        };

        {
            let report = report.clone();

            // The list is borrowed while this runs, so the state comes from the event.
            list_state.set_scroll_handler(move |event, window, cx| {
                report(event.is_following_tail, window, cx)
            });
        }

        let sync: Rc<dyn Fn(&mut Window, &mut App)> = {
            let list = list_state.clone();

            Rc::new(move |window, cx| report(list.is_following_tail(), window, cx))
        };

        let show_time = self
            .show_time
            .unwrap_or_else(|| self.entries.iter().any(|entry| entry.time.is_some()));
        let mono_size = density.text_size() - px(1.0);
        let time_chars = self
            .entries
            .iter()
            .filter_map(|entry| entry.time.as_ref().map(|time| time.chars().count()))
            .max()
            .unwrap_or(0);
        let level_labels: Vec<Option<SharedString>> = self
            .entries
            .iter()
            .map(|entry| level_text(entry, cx))
            .collect();
        let show_level = visible.iter().any(|&index| level_labels[index].is_some());
        let level_chars = level_labels
            .iter()
            .flatten()
            .map(|level| level.chars().count())
            .max()
            .unwrap_or(0)
            .max(cx.text(Text::LogViewLevel).chars().count());
        let time_width = column_width(time_chars, mono_size);
        let level_width = column_width(level_chars, mono_size);
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let label = self.label.unwrap_or_else(|| cx.text(Text::LogViewLabel));

        let header = div()
            .flex()
            .flex_none()
            .py(tokens::SPACE_2)
            .border_b_1()
            .border_color(colors.line)
            .bg(colors.surface)
            .text_color(colors.ink_muted)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(px(12.0))
            .line_height(px(12.0))
            .when(show_time, |head| {
                head.child(
                    div()
                        .w(time_width)
                        .flex_none()
                        .px(tokens::SPACE_3)
                        .child(cx.text(Text::LogViewTime)),
                )
            })
            .when(show_level, |head| {
                head.child(
                    div()
                        .w(level_width)
                        .flex_none()
                        .px(tokens::SPACE_3)
                        .child(cx.text(Text::LogViewLevel)),
                )
            })
            .child(
                div()
                    .flex_1()
                    .px(tokens::SPACE_3)
                    .child(cx.text(Text::LogViewMessage)),
            );

        let rows = {
            let entries = self.entries.clone();
            let visible = visible.clone();
            let levels = Rc::new(level_labels);

            list(list_state.clone(), move |position, _, cx| {
                let index = visible[position];
                let entry = &entries[index];
                let theme = cx.theme();
                let colors = &theme.colors;
                let (background, level_color) = match entry.tone {
                    Tone::Neutral => (colors.bg, colors.ink_muted),
                    Tone::Info => (colors.bg, colors.info),
                    Tone::Success => (colors.bg, colors.success),
                    Tone::Warning => (colors.warning_bg, colors.warning),
                    Tone::Danger => (colors.danger_bg, colors.danger),
                };
                let is_strong = matches!(entry.tone, Tone::Warning | Tone::Danger);
                let cell = |width: Pixels| {
                    div()
                        .flex_none()
                        .w(width)
                        .px(tokens::SPACE_3)
                        .py(tokens::SPACE_1)
                        .whitespace_nowrap()
                };

                div()
                    .id(entry.id.clone())
                    .flex()
                    .w_full()
                    .when(position > 0, |row| {
                        row.border_t_1().border_color(colors.line)
                    })
                    .bg(background)
                    .when(show_time, |row| {
                        row.child(
                            cell(time_width)
                                .text_color(colors.ink_muted)
                                .children(entry.time.clone()),
                        )
                    })
                    .when(show_level, |row| {
                        row.child(
                            cell(level_width)
                                .text_color(level_color)
                                .when(is_strong, |level| level.font_weight(FontWeight::MEDIUM))
                                .children(levels[index].clone()),
                        )
                    })
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .px(tokens::SPACE_3)
                            .py(tokens::SPACE_1)
                            .child(entry.text.clone()),
                    )
                    .into_any_element()
            })
            .size_full()
        };

        let drawn = sync.clone();
        let go_to_end = {
            let (list_state, focus, sync) = (list_state.clone(), list_focus.clone(), sync.clone());

            move |window: &mut Window, cx: &mut App| {
                list_state.set_follow_mode(FollowMode::Tail);
                focus.focus(window, cx);
                sync(window, cx);
            }
        };
        let jump = (follow && new_count > 0).then(|| {
            let label = cx.text_count(Text::LogViewNewEntries, new_count);
            let go = go_to_end.clone();

            div()
                .absolute()
                .right(tokens::SPACE_4)
                .bottom(tokens::SPACE_3)
                .child(
                    Button::new((self.id.clone(), "jump"), label)
                        .icon(IconName::ArrowDownward)
                        .on_click(move |_, window, cx| go(window, cx)),
                )
        });

        let on_filter = self.on_filter_change.clone();
        let own_filter = self.filter.is_none();
        let filter_state = state.clone();
        let bar = self.show_filter.then(|| {
            div()
                .flex_none()
                .px(tokens::SPACE_3)
                .py(tokens::SPACE_2)
                .border_b_1()
                .border_color(colors.line)
                .bg(colors.surface)
                .child(
                    SegmentedControl::new((self.id.clone(), "filter"))
                        .label(cx.text(Text::LogViewFilter))
                        .items([
                            SegmentedControlItem::new("all", cx.text(Text::LogViewFilterAll)),
                            SegmentedControlItem::new(
                                "warning",
                                cx.text(Text::LogViewFilterWarning),
                            ),
                            SegmentedControlItem::new("danger", cx.text(Text::LogViewFilterDanger)),
                        ])
                        .value(filter_value(filter))
                        .on_value_change(move |value, window, cx| {
                            let next = filter_of(value);

                            if own_filter {
                                filter_state.update(cx, |state, cx| {
                                    state.filter = next;
                                    cx.notify();
                                });
                            }

                            if let Some(handler) = &on_filter {
                                handler(next, window, cx);
                            }
                        }),
                )
        });

        let scroll_state = list_state.clone();
        let key_focus: FocusHandle = list_focus.clone();
        let bar_scroll = settling_scrollbar(&self.id, &list_state, window, cx);
        let empty: Option<AnyElement> = visible.is_empty().then(|| {
            div()
                .p(tokens::SPACE_4)
                .text_color(colors.ink_muted)
                .font_family(tokens::FONT_SANS)
                .flex()
                .justify_center()
                .child(cx.text(Text::LogViewEmpty))
                .into_any_element()
        });

        div()
            .id(self.id.clone())
            .flex()
            .flex_col()
            .w_full()
            .h(self.height)
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .children(bar)
            .child(
                div()
                    .id((self.id.clone(), "log"))
                    .role(Role::Log)
                    .aria_label(label)
                    .relative()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_h_0()
                    .track_focus(&key_focus.tab_stop(true))
                    .on_key_down(move |event, window, cx| {
                        let viewport = scroll_state.viewport_bounds().size.height;

                        match event.keystroke.key.as_str() {
                            "up" => scroll_state.scroll_by(-ARROW_STEP),
                            "down" => scroll_state.scroll_by(ARROW_STEP),
                            "pageup" => scroll_state.scroll_by(-viewport),
                            "pagedown" => scroll_state.scroll_by(viewport),
                            "home" => scroll_state.scroll_to(ListOffset {
                                item_ix: 0,
                                offset_in_item: px(0.0),
                            }),
                            "end" if follow => scroll_state.set_follow_mode(FollowMode::Tail),
                            "end" => scroll_state.scroll_to_end(),
                            _ => return,
                        }

                        sync(window, cx);
                        let after_layout = sync.clone();
                        window.on_next_frame(move |window, cx| after_layout(window, cx));
                        cx.stop_propagation();
                    })
                    .child(header)
                    .child(
                        div()
                            .font_family(tokens::FONT_MONO)
                            .text_size(mono_size)
                            .line_height(mono_size * 1.5)
                            .flex_1()
                            .min_h_0()
                            .overflow_hidden()
                            .relative()
                            .child(if visible.is_empty() {
                                div().into_any_element()
                            } else {
                                rows.into_any_element()
                            })
                            .child(after_draw(drawn))
                            .child(bar_scroll),
                    )
                    .children(empty)
                    .children(jump)
                    .when(shows_focus, |log| log.child(focus_ring(px(-1.0), cx))),
            )
    }
}
