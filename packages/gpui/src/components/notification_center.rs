use super::button::{Button, ButtonVariant};
use super::dialog::{DialogHeader, DialogTitle};
use super::empty_state::{EmptyState, EmptyStateDescription, EmptyStateTitle};
use super::icon::Icon;
use super::notification_bell::NotificationBell;
use super::open::{Layer, OpenProps, open_api};
use super::popover::Align;
use super::popup::Popup;
use super::segmented_control::{SegmentedControl, SegmentedControlItem};
use super::sheet::Sheet;
use super::spinner::Spinner;
use super::tooltip::Tooltip;
use super::{Size, Tone};
use crate::OpenHandle;
use crate::core::moments;
use crate::icon_name::IconName;
use crate::shared::{Fade, scrollbar};
use crate::strings::{ActiveStrings, Language, Strings};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FocusHandle, FontWeight, Hsla, IntoElement, Pixels, RenderOnce,
    Role, ScrollHandle, SharedString, Window, div, prelude::*, px,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;
use std::time::{SystemTime, UNIX_EPOCH};

/// Below this window width the center opens as a sheet instead of a popover.
const SHEET_BELOW: Pixels = px(640.0);

type IdHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;
type SelectHandler = Rc<dyn Fn(&NotificationItem, &mut Window, &mut App)>;
type PlainHandler = Rc<dyn Fn(&mut Window, &mut App)>;
type FilterHandler = Rc<dyn Fn(NotificationFilter, &mut Window, &mut App)>;

/// One notification of a [`NotificationCenter`].
#[derive(Clone, Debug)]
pub struct NotificationItem {
    body: Option<SharedString>,
    icon: Option<IconName>,
    id: SharedString,
    read: bool,
    time: i64,
    title: SharedString,
    tone: Tone,
}

impl NotificationItem {
    /// `id` must be unique in the list. `time` is seconds since the Unix epoch.
    pub fn new(id: impl Into<SharedString>, title: impl Into<SharedString>, time: i64) -> Self {
        Self {
            body: None,
            icon: None,
            id: id.into(),
            read: false,
            time,
            title: title.into(),
            tone: Tone::Neutral,
        }
    }

    /// Keep it to two lines.
    pub fn body(mut self, body: impl Into<SharedString>) -> Self {
        self.body = Some(body.into());
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn id(&self) -> &SharedString {
        &self.id
    }

    pub fn read(mut self, read: bool) -> Self {
        self.read = read;
        self
    }

    pub fn is_read(&self) -> bool {
        self.read
    }

    /// The only thing that gets colour: the icon tile and the unread square. Default `Neutral`.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum NotificationFilter {
    #[default]
    All,
    Unread,
}

struct State {
    filter: NotificationFilter,
    known: Vec<SharedString>,
    announced: Option<SharedString>,
    requested_at: Option<usize>,
    scroll: ScrollHandle,
}

/// A bell with a count that opens a panel of notifications grouped by day: a popover from 640px up
/// and a sheet below. The app keeps the items, newest first, and updates them in `on_read`,
/// `on_unread` and `on_read_all`.
///
/// Times show relative ("5 minutes ago") with the full date on hover. Arrow Up and Down, Home and
/// End move between the items, Arrow Right reaches the mark read button of the item and Arrow
/// Left goes back, Enter opens the item and Esc closes the panel and returns to the bell. New
/// items that arrive while it is open are announced as "2 new notifications".
#[derive(IntoElement)]
pub struct NotificationCenter {
    id: ElementId,
    align: Align,
    close_on_select: bool,
    filter: Option<NotificationFilter>,
    infinite: bool,
    items: Rc<[NotificationItem]>,
    label: Option<SharedString>,
    loading: bool,
    now: Option<i64>,
    on_filter_change: Option<FilterHandler>,
    on_load_more: Option<PlainHandler>,
    on_read: Option<IdHandler>,
    on_read_all: Option<PlainHandler>,
    on_select: Option<SelectHandler>,
    on_unread: Option<IdHandler>,
    open: OpenProps,
    unread_count: Option<usize>,
    utc_offset: i32,
    width: Pixels,
}

impl NotificationCenter {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            align: Align::End,
            close_on_select: true,
            filter: None,
            infinite: false,
            items: Rc::from([]),
            label: None,
            loading: false,
            now: None,
            on_filter_change: None,
            on_load_more: None,
            on_read: None,
            on_read_all: None,
            on_select: None,
            on_unread: None,
            open: OpenProps::default(),
            unread_count: None,
            utc_offset: 0,
            width: px(400.0),
        }
    }

    /// Sets which edge of the bell the popover lines up with. Default `End`.
    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Closes the panel after `on_select`. Default true.
    pub fn close_on_select(mut self, close_on_select: bool) -> Self {
        self.close_on_select = close_on_select;
        self
    }

    /// Sets the filter, when the app owns it. Pair it with `on_filter_change`.
    pub fn filter(mut self, filter: NotificationFilter) -> Self {
        self.filter = Some(filter);
        self
    }

    /// With `on_load_more`, loads on its own when the end of the list scrolls into view, instead
    /// of waiting for a click on "Load more".
    pub fn infinite(mut self, infinite: bool) -> Self {
        self.infinite = infinite;
        self
    }

    /// Newest first. Pass an `Rc<[NotificationItem]>` that the app keeps to avoid copying the
    /// items on each frame.
    pub fn items(mut self, items: impl Into<Rc<[NotificationItem]>>) -> Self {
        self.items = items.into();
        self
    }

    /// Names the bell and the panel. Default "Notifications".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Shows a spinner after the last item while the next page loads.
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }

    /// Sets the current time in seconds since the Unix epoch, for "Today" and the relative times.
    /// Default: the system clock.
    pub fn now(mut self, now: i64) -> Self {
        self.now = Some(now);
        self
    }

    pub fn on_filter_change(
        mut self,
        handler: impl Fn(NotificationFilter, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_filter_change = Some(Rc::new(handler));
        self
    }

    /// Shows "Load more" after the last item. Set it only while there is more to load.
    pub fn on_load_more(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_load_more = Some(Rc::new(handler));
        self
    }

    pub fn on_read(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_read = Some(Rc::new(handler));
        self
    }

    pub fn on_read_all(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_read_all = Some(Rc::new(handler));
        self
    }

    /// Runs on a click or Enter on an item.
    pub fn on_select(
        mut self,
        handler: impl Fn(&NotificationItem, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    pub fn on_unread(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_unread = Some(Rc::new(handler));
        self
    }

    /// The real total of unread notifications, when `items` is only the first page.
    pub fn unread_count(mut self, unread_count: usize) -> Self {
        self.unread_count = Some(unread_count);
        self
    }

    /// Sets the offset of the time zone from UTC in minutes. Default 0.
    pub fn utc_offset(mut self, minutes: i32) -> Self {
        self.utc_offset = minutes;
        self
    }

    /// Sets the width of the popover. Default 400px.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = width;
        self
    }

    open_api!(open);
}

fn tone_colors(tone: Tone, colors: &crate::tokens::Colors) -> (Hsla, Hsla, Hsla) {
    match tone {
        Tone::Neutral => (colors.line_strong, colors.bg, colors.ink_muted),
        Tone::Info => (colors.info, colors.info_bg, colors.info),
        Tone::Success => (colors.success, colors.success_bg, colors.success),
        Tone::Warning => (colors.warning, colors.warning_bg, colors.warning),
        Tone::Danger => (colors.danger, colors.danger_bg, colors.danger),
    }
}

fn system_now() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64)
}

fn day_name(day: i64, today: i64, language: Language, cx: &App) -> SharedString {
    match today - day {
        0 => cx.text(Text::NotifyToday),
        1 => cx.text(Text::NotifyYesterday),
        _ => moments::long_date(day, today, language).into(),
    }
}

/// The handles that let the keyboard move between the items and their buttons.
struct Handles {
    buttons: Vec<FocusHandle>,
    items: Vec<FocusHandle>,
}

impl RenderOnce for NotificationCenter {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let id = self.id.clone();
        let handle = match self.open.handle.clone() {
            Some(handle) => handle,
            None => window
                .use_keyed_state((id.clone(), "handle"), cx, |window, cx| {
                    let handle = OpenHandle::new(cx);

                    if self.open.default_open {
                        let start = handle.clone();

                        window.defer(cx, move |window, cx| start.open(window, cx));
                    }

                    handle
                })
                .read(cx)
                .clone(),
        };
        let layer = OpenProps {
            handle: Some(handle.clone()),
            open: self.open.open,
            on_close: self.open.on_close.clone(),
            on_open: self.open.on_open.clone(),
            default_open: false,
        }
        .bind(&id, window, cx);
        let state = window.use_keyed_state((id.clone(), "state"), cx, |_, _| State {
            filter: NotificationFilter::All,
            known: Vec::new(),
            announced: None,
            requested_at: None,
            scroll: ScrollHandle::new(),
        });
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let language = cx.global::<Strings>().language();
        let offset = self.utc_offset;
        let now = self.now.unwrap_or_else(system_now);
        let today = moments::day_number(now, offset);
        let is_open = layer.is_open(cx);
        let is_sheet = window.viewport_size().width < SHEET_BELOW;
        let filter = self.filter.unwrap_or(state.read(cx).filter);
        let unread = self
            .unread_count
            .unwrap_or_else(|| self.items.iter().filter(|item| !item.read).count());
        let visible: Vec<NotificationItem> = self
            .items
            .iter()
            .filter(|item| filter == NotificationFilter::All || !item.read)
            .cloned()
            .collect();
        let title = self
            .label
            .clone()
            .unwrap_or_else(|| cx.text(Text::NotifyTitle));

        let new_text = state.update(cx, |state, cx| {
            let ids: Vec<SharedString> = self.items.iter().map(|item| item.id.clone()).collect();
            let added = ids.iter().filter(|id| !state.known.contains(id)).count();

            if is_open && !state.known.is_empty() && added > 0 {
                state.announced = Some(cx.text_count(Text::NotifyNew, added));
            } else if !is_open {
                state.announced = None;
            }

            state.known = ids;

            state.announced.clone()
        });
        let scroll = state.read(cx).scroll.clone();

        let focuses: Vec<(FocusHandle, FocusHandle)> = visible
            .iter()
            .map(|item| {
                let handle = |kind: &str, window: &mut Window, cx: &mut App| {
                    window
                        .use_keyed_state(
                            (id.clone(), format!("{kind}-{}", item.id)),
                            cx,
                            |_, cx| cx.focus_handle(),
                        )
                        .read(cx)
                        .clone()
                };

                (handle("item", window, cx), handle("mark", window, cx))
            })
            .collect();
        let handles = Rc::new(Handles {
            items: focuses.iter().map(|(item, _)| item.clone()).collect(),
            buttons: focuses.iter().map(|(_, button)| button.clone()).collect(),
        });
        let focus = window
            .use_keyed_state((id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();

        let body = {
            let on_filter = self.on_filter_change.clone();
            let own_filter = self.filter.is_none();
            let filter_state = state.clone();
            let toolbar = div()
                .flex()
                .flex_col()
                .flex_none()
                .gap(tokens::SPACE_3)
                .px(tokens::SPACE_4)
                .pt(tokens::SPACE_3)
                .pb(tokens::SPACE_3)
                .child(
                    div()
                        .flex()
                        .items_center()
                        .justify_between()
                        .gap(tokens::SPACE_3)
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .gap(tokens::SPACE_3)
                                .when(!is_sheet, |left| {
                                    left.child(
                                        div()
                                            .text_size(px(16.0))
                                            .line_height(px(24.0))
                                            .font_weight(FontWeight::SEMIBOLD)
                                            .child(title.clone()),
                                    )
                                })
                                .child(
                                    div()
                                        .text_color(colors.ink_muted)
                                        .text_size(density.text_size() - px(1.0))
                                        .line_height(density.line_height())
                                        .child(cx.text_count(Text::NotifyUnread, unread)),
                                ),
                        )
                        .child({
                            let read_all = self.on_read_all.clone();

                            Button::new((id.clone(), "read-all"), cx.text(Text::NotifyMarkAll))
                                .icon(IconName::DoneAll)
                                .variant(ButtonVariant::Ghost)
                                .size(Size::Sm)
                                .disabled(unread == 0)
                                .on_click(move |_, window, cx| {
                                    if let Some(read_all) = &read_all {
                                        read_all(window, cx);
                                    }
                                })
                        }),
                )
                .child(
                    div().flex().child(
                        SegmentedControl::new((id.clone(), "filter"))
                            .label(cx.text(Text::NotifyFilterLabel))
                            .items([
                                SegmentedControlItem::new("all", cx.text(Text::NotifyFilterAll)),
                                SegmentedControlItem::new(
                                    "unread",
                                    cx.text(Text::NotifyFilterUnread),
                                ),
                            ])
                            .value(match filter {
                                NotificationFilter::All => "all",
                                NotificationFilter::Unread => "unread",
                            })
                            .on_value_change(move |value, window, cx| {
                                let next = if value == "unread" {
                                    NotificationFilter::Unread
                                } else {
                                    NotificationFilter::All
                                };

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
                    ),
                );

            let list = if visible.is_empty() {
                let (title_key, description_key) = match filter {
                    NotificationFilter::All => (Text::NotifyEmptyTitle, Text::NotifyEmptyDesc),
                    NotificationFilter::Unread => {
                        (Text::NotifyEmptyUnreadTitle, Text::NotifyEmptyUnreadDesc)
                    }
                };

                div()
                    .p(tokens::SPACE_4)
                    .border_t_1()
                    .border_color(colors.line)
                    .child(
                        EmptyState::new()
                            .icon(IconName::Notifications)
                            .child(EmptyStateTitle::new(cx.text(title_key)))
                            .child(EmptyStateDescription::new(cx.text(description_key))),
                    )
                    .into_any_element()
            } else {
                let mut rows: Vec<AnyElement> = Vec::new();
                let mut last_day = None;

                for (position, item) in visible.iter().enumerate() {
                    let day = moments::day_number(item.time, offset);

                    if last_day != Some(day) {
                        last_day = Some(day);
                        rows.push(
                            div()
                                .px(tokens::SPACE_4)
                                .py(tokens::SPACE_2)
                                .border_t_1()
                                .border_b_1()
                                .border_color(colors.line)
                                .bg(colors.surface)
                                .text_color(colors.ink_muted)
                                .text_size(density.text_size() - px(1.0))
                                .font_weight(FontWeight::MEDIUM)
                                .child(day_name(day, today, language, cx))
                                .into_any_element(),
                        );
                    } else {
                        rows.push(div().h(px(1.0)).bg(colors.line).into_any_element());
                    }

                    rows.push(
                        row(
                            &id,
                            item,
                            position,
                            &handles,
                            &layer,
                            &self,
                            (now, offset, today, language),
                            window,
                            cx,
                        )
                        .into_any_element(),
                    );
                }

                rows.push(footer(&self, &state, &scroll, window, cx).into_any_element());

                let key_handles = handles.clone();

                div()
                    .relative()
                    .flex_1()
                    .min_h_0()
                    .child(
                        div()
                            .id((id.clone(), "list"))
                            .role(Role::List)
                            .overflow_y_scroll()
                            .track_scroll(&scroll)
                            .size_full()
                            .on_key_down(move |event, window, cx| {
                                move_focus(&key_handles, event.keystroke.key.as_str(), window, cx)
                            })
                            .children(rows),
                    )
                    .child(scrollbar(&scroll, ScrollbarAxis::Vertical, cx))
                    .into_any_element()
            };

            div()
                .flex()
                .flex_col()
                .size_full()
                .min_h_0()
                .child(toolbar)
                .child(list)
        };

        let live = div()
            .id((id.clone(), "live"))
            .role(Role::Status)
            .aria_label(new_text.unwrap_or_default())
            .absolute()
            .size_0();
        let bell = NotificationBell::new((id.clone(), "bell"))
            .count(unread)
            .label(match unread {
                0 => title.clone(),
                count => cx.text_count(Text::NotifyBellUnread, count),
            });

        if is_sheet {
            let sheet = Sheet::new((id.clone(), "sheet"))
                .label(title.clone())
                .width(self.width)
                .trigger(bell)
                .handle(&handle);
            let sheet = match self.open.open {
                Some(open) => sheet.open(open),
                None => sheet,
            };
            let sheet = match self.open.on_open.clone() {
                Some(on_open) => sheet.on_open(move |window, cx| on_open(window, cx)),
                None => sheet,
            };
            let sheet = match self.open.on_close.clone() {
                Some(on_close) => sheet.on_close(move |window, cx| on_close(window, cx)),
                None => sheet,
            };

            return sheet
                .child(DialogHeader::new().child(DialogTitle::new(title)))
                .child(div().flex_1().min_h_0().child(body))
                .child(live)
                .into_any_element();
        }

        let note = layer.clone();
        let press = layer.clone();
        let keys = layer.clone();
        let keys_focus = focus.clone();
        let popup = Popup::new((id.clone(), "popup"), bell)
            .anchor(self.align.below())
            .offset(px(4.0))
            .capture_any_mouse_down(move |_, _, cx| note.note_press(cx))
            .on_click(move |_, window, cx| press.click_trigger(window, cx))
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();
                let from_content = keys_focus.contains_focused(window, cx);

                if keys.escape(key, None, window, cx) {
                    cx.stop_propagation();
                } else if matches!(key, "enter" | "space") && !from_content {
                    keys.toggle(window, cx);
                }
            });

        if !is_open {
            return div().child(popup).into_any_element();
        }

        layer.attach(&id, &focus, handles.items.first(), window, cx);

        let max_width = window.viewport_size().width - tokens::SPACE_4 * 2.0;

        popup
            .content(
                layer
                    .panel(cx)
                    .id((id.clone(), "panel"))
                    .role(Role::Dialog)
                    .aria_label(title)
                    .track_focus(&focus)
                    .tab_group()
                    .w(self.width)
                    .max_w(max_width)
                    .max_h((window.viewport_size().height - px(80.0)).min(px(640.0)))
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .child(body)
                    .child(live),
            )
            .into_any_element()
    }
}

#[allow(clippy::too_many_arguments)]
fn row(
    id: &ElementId,
    item: &NotificationItem,
    position: usize,
    handles: &Rc<Handles>,
    layer: &Layer,
    center: &NotificationCenter,
    (now, offset, today, language): (i64, i32, i64, Language),
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement {
    let theme = cx.theme().clone();
    let colors = &theme.colors;
    let focus = handles.items[position].clone();
    let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let (border, tile, icon_color) = tone_colors(item.tone, colors);
    let marker = if item.tone == Tone::Neutral {
        colors.ink
    } else {
        icon_color
    };
    let ago = moments::ago_text(&moments::ago(item.time, now, offset, language), language);
    let full = format!(
        "{}, {}",
        moments::long_date(moments::day_number(item.time, offset), today, language),
        moments::clock(item.time, offset, language)
    );
    let name = if item.read {
        item.title.clone()
    } else {
        format!("{}: {}", cx.text(Text::NotifyUnreadItem), item.title).into()
    };
    let mark_label = if item.read {
        cx.text(Text::NotifyMarkUnread)
    } else {
        cx.text(Text::NotifyMarkRead)
    };
    let (on_read, on_unread) = (center.on_read.clone(), center.on_unread.clone());
    let select = center.on_select.clone();
    let close = center.close_on_select;
    let (layer, selected) = (layer.clone(), item.clone());
    let marked = item.id.clone();
    let was_read = item.read;
    let row_id = (id.clone(), format!("row-{}", item.id));
    let fade = Fade::new(row_id.clone(), window, cx);

    fade.track(div().id(row_id))
        .role(Role::ListItem)
        .aria_label(name)
        .relative()
        .flex()
        .gap(tokens::SPACE_3)
        .pl(tokens::SPACE_4)
        .pr(tokens::SPACE_12)
        .py(tokens::SPACE_3)
        .bg(fade.color([colors.bg, colors.surface_hover, colors.surface_hover]))
        .cursor_pointer()
        .track_focus(&focus.tab_stop(position == 0))
        .on_click(move |_, window, cx| {
            if let Some(select) = &select {
                select(&selected, window, cx);
            }

            if close {
                layer.set(false, window, cx);
            }
        })
        .child(
            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .size(px(32.0))
                .border_1()
                .border_color(border)
                .bg(tile)
                .text_color(icon_color)
                .child(Icon::new(item.icon.unwrap_or(IconName::Notifications))),
        )
        .child(
            div()
                .flex()
                .flex_col()
                .flex_1()
                .min_w_0()
                .child(
                    div()
                        .truncate()
                        .when(!item.read, |title| title.font_weight(FontWeight::SEMIBOLD))
                        .child(item.title.clone()),
                )
                .children(item.body.clone().map(|body| {
                    div()
                        .mt(px(2.0))
                        .text_color(colors.ink_muted)
                        .line_clamp(2)
                        .text_ellipsis()
                        .child(body)
                }))
                .child(
                    div().mt(px(2.0)).child(Tooltip::new(
                        (id.clone(), format!("time-{}", item.id)),
                        div()
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_MONO)
                            .text_size(px(12.0))
                            .child(ago),
                        full,
                    )),
                ),
        )
        .child(
            div()
                .absolute()
                .top(tokens::SPACE_3 + px(6.0))
                .right(tokens::SPACE_4)
                .size(px(8.0))
                .when(!item.read, |square| square.bg(marker)),
        )
        .child(
            div()
                .absolute()
                .right(tokens::SPACE_2)
                .bottom(tokens::SPACE_2)
                .child(
                    Button::new((id.clone(), format!("mark-{}", item.id)), mark_label)
                        .focus_handle(&handles.buttons[position].clone().tab_stop(false))
                        .icon(if item.read {
                            IconName::Mail
                        } else {
                            IconName::Done
                        })
                        .icon_only(true)
                        .variant(ButtonVariant::Ghost)
                        .size(Size::Sm)
                        .on_click(move |_, window, cx| {
                            cx.stop_propagation();

                            let handler = if was_read { &on_unread } else { &on_read };

                            if let Some(handler) = handler {
                                handler(&marked, window, cx);
                            }
                        }),
                ),
        )
        .when(shows_focus, |row| {
            row.child(
                div()
                    .absolute()
                    .inset_0()
                    .border_2()
                    .border_color(cx.theme().colors.focus),
            )
        })
}

/// "Load more", or the spinner while the next page loads. With `infinite` it asks for the next
/// page by itself once the end of the list is in view.
fn footer(
    center: &NotificationCenter,
    state: &gpui::Entity<State>,
    scroll: &ScrollHandle,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement {
    let id = center.id.clone();
    let load = center.on_load_more.clone();
    let count = center.items.len();

    if center.loading {
        return div()
            .flex()
            .justify_center()
            .p(tokens::SPACE_4)
            .child(Spinner::new((id, "loading")).label(cx.text(Text::NotifyLoading)))
            .into_any_element();
    }

    let Some(load) = load else {
        return div().into_any_element();
    };

    if center.infinite {
        let measured = scroll.bounds().size.height > px(0.0);
        let at_end = scroll.offset().y <= -scroll.max_offset().y + px(8.0);

        if measured && at_end && state.read(cx).requested_at != Some(count) {
            let load = load.clone();

            state.update(cx, |state, _| state.requested_at = Some(count));
            window.defer(cx, move |window, cx| load(window, cx));
        } else if !measured {
            window.on_next_frame(|window, _| window.refresh());
        }

        return div().into_any_element();
    }

    div()
        .p(tokens::SPACE_3)
        .border_t_1()
        .border_color(cx.theme().colors.line)
        .child(
            Button::new((id, "load-more"), cx.text(Text::NotifyLoadMore))
                .variant(ButtonVariant::Ghost)
                .block(true)
                .on_click(move |_, window, cx| load(window, cx)),
        )
        .into_any_element()
}

/// Arrow Up and Down, Home and End move between the items, Right reaches the mark button of the
/// item and Left goes back.
fn move_focus(handles: &Handles, key: &str, window: &mut Window, cx: &mut App) {
    let Some(item) = handles
        .items
        .iter()
        .position(|handle| handle.contains_focused(window, cx))
    else {
        return;
    };
    let on_button = handles.buttons[item].contains_focused(window, cx);
    let last = handles.items.len() - 1;
    let target = match key {
        "down" => handles.items[(item + 1).min(last)].clone(),
        "up" => handles.items[item.saturating_sub(1)].clone(),
        "home" => handles.items[0].clone(),
        "end" => handles.items[last].clone(),
        "right" if !on_button => handles.buttons[item].clone(),
        "left" if on_button => handles.items[item].clone(),
        _ => return,
    };

    target.focus(window, cx);
    cx.stop_propagation();
}
