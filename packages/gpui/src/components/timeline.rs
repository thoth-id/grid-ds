use super::Size;
use super::button::{Button, ButtonVariant};
use super::icon::Icon;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ElementId, FontWeight, Hsla, IntoElement, RenderOnce, Role, SharedString, Window, div,
    prelude::*, px,
};

/// The one state an item can show. Only that state gets colour.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum TimelineStatus {
    Current,
    Success,
    Warning,
    Danger,
}

pub struct TimelineItem {
    description: Option<SharedString>,
    icon: Option<IconName>,
    status: Option<TimelineStatus>,
    time: Option<SharedString>,
    title: SharedString,
}

impl TimelineItem {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            description: None,
            icon: None,
            status: None,
            time: None,
            title: title.into(),
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Drawn in the marker, 12px.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Colours the marker. A word names the state for screen readers.
    pub fn status(mut self, status: TimelineStatus) -> Self {
        self.status = Some(status);
        self
    }

    /// Shown in Mono, as written.
    pub fn time(mut self, time: impl Into<SharedString>) -> Self {
        self.time = Some(time.into());
        self
    }
}

/// A vertical history of activity or an order: square markers joined by a 1px line.
/// List the newest first and give every item a time.
#[derive(IntoElement)]
pub struct Timeline {
    id: ElementId,
    compact: bool,
    items: Vec<TimelineItem>,
    label: Option<SharedString>,
    max_items: Option<usize>,
}

impl Timeline {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            compact: false,
            items: Vec::new(),
            label: None,
            max_items: None,
        }
    }

    /// Tightens the spacing. The Product density does it too.
    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = TimelineItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Shows this many items and a "Show more" button for the rest.
    pub fn max_items(mut self, max_items: usize) -> Self {
        self.max_items = Some(max_items);
        self
    }
}

fn status_word(status: TimelineStatus) -> Text {
    match status {
        TimelineStatus::Current => Text::ExtrasTimelineStatusCurrent,
        TimelineStatus::Success => Text::ExtrasTimelineStatusSuccess,
        TimelineStatus::Warning => Text::ExtrasTimelineStatusWarning,
        TimelineStatus::Danger => Text::ExtrasTimelineStatusDanger,
    }
}

impl RenderOnce for Timeline {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let is_expanded = window.use_keyed_state((self.id.clone(), "expanded"), cx, |_, _| false);
        let expanded = *is_expanded.read(cx);
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let line_height = density.line_height();
        let gap = if self.compact || density == Density::Compact {
            tokens::SPACE_3
        } else {
            tokens::SPACE_6
        };
        let is_over = self.max_items.is_some_and(|max| self.items.len() > max);
        let shown = match self.max_items {
            Some(max) if is_over && !expanded => max,
            _ => self.items.len(),
        };
        let more_label = cx.text(if expanded {
            Text::ExtrasTimelineShowLess
        } else {
            Text::ExtrasTimelineShowMore
        });
        let words: Vec<Option<SharedString>> = self
            .items
            .iter()
            .map(|item| item.status.map(|status| cx.text(status_word(status))))
            .collect();

        let items = self
            .items
            .into_iter()
            .zip(words)
            .take(shown)
            .enumerate()
            .map(|(index, (item, word))| {
                let (border, fill, ink): (Hsla, Hsla, Hsla) = match item.status {
                    Some(TimelineStatus::Current) => {
                        (colors.primary, colors.primary, colors.on_primary)
                    }
                    Some(TimelineStatus::Success) => {
                        (colors.success, colors.success_bg, colors.success)
                    }
                    Some(TimelineStatus::Warning) => {
                        (colors.warning, colors.warning_bg, colors.warning)
                    }
                    Some(TimelineStatus::Danger) => {
                        (colors.danger, colors.danger_bg, colors.danger)
                    }
                    None => (colors.line_strong, colors.bg, colors.ink_muted),
                };
                let is_last = index + 1 == shown;
                let name = match &word {
                    Some(word) => format!("{} ({word})", item.title).into(),
                    None => item.title.clone(),
                };

                div()
                    .id(("item", index))
                    .role(Role::ListItem)
                    .aria_label(name)
                    .relative()
                    .flex()
                    .gap(tokens::SPACE_3)
                    .when(!is_last, |row| row.pb(gap))
                    .when(!is_last, |row| {
                        row.child(
                            div()
                                .absolute()
                                .left(px(7.5))
                                .top(line_height)
                                .bottom_0()
                                .w(px(1.0))
                                .bg(colors.line),
                        )
                    })
                    .child(
                        div()
                            .flex()
                            .flex_none()
                            .items_center()
                            .justify_center()
                            .size(px(16.0))
                            .mt((line_height - px(16.0)) / 2.0)
                            .border_1()
                            .border_color(border)
                            .bg(fill)
                            .text_color(ink)
                            .children(item.icon.map(|icon| Icon::new(icon).size(px(12.0)))),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .child(
                                div()
                                    .flex()
                                    .flex_wrap()
                                    .items_baseline()
                                    .gap_x(tokens::SPACE_3)
                                    .child(
                                        div().font_weight(FontWeight::SEMIBOLD).child(item.title),
                                    )
                                    .children(item.time.map(|time| {
                                        div()
                                            .text_color(colors.ink_muted)
                                            .font_family(tokens::FONT_MONO)
                                            .text_size(density.text_size() - px(1.0))
                                            .whitespace_nowrap()
                                            .child(time)
                                    })),
                            )
                            .children(item.description.map(|description| {
                                div().text_color(colors.ink_muted).child(description)
                            })),
                    )
            });

        div()
            .flex()
            .flex_col()
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(line_height)
            .text_color(colors.ink)
            .child(
                div()
                    .id("list")
                    .role(Role::List)
                    .when_some(self.label, |list, label| list.aria_label(label))
                    .children(items),
            )
            .when(is_over, |timeline| {
                let expanded_state = is_expanded.clone();

                timeline.child(
                    div().flex().mt(tokens::SPACE_2).ml(px(18.0)).child(
                        Button::new((self.id, "more"), more_label)
                            .size(Size::Sm)
                            .variant(ButtonVariant::Ghost)
                            .on_click(move |_, _, cx| {
                                expanded_state.update(cx, |expanded, cx| {
                                    *expanded = !*expanded;
                                    cx.notify();
                                });
                            }),
                    ),
                )
            })
    }
}
