use super::button::Button;
use super::chat_message::{ChatAttachment, ChatMessage, ChatStatus};
use super::icon_button::IconButton;
use crate::core::moments;
use crate::icon_name::IconName;
use crate::shared::{after_draw, focus_ring, settling_scrollbar};
use crate::strings::{ActiveStrings, Strings};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FollowMode, IntoElement, ListAlignment, ListOffset, ListState,
    ParentElement, Pixels, RenderOnce, Role, SharedString, Window, div, list, prelude::*, px,
};
use std::cell::Cell;
use std::rc::Rc;
use std::time::{SystemTime, UNIX_EPOCH};

/// How many lines the arrow keys scroll by.
const ARROW_STEP: Pixels = px(40.0);

/// Messages from the same author within this many seconds share one header.
const GROUP_WITHIN: i64 = 300;

type Render = Rc<dyn Fn(&ChatEntry, &ChatRow, &mut Window, &mut App) -> AnyElement>;
type Announcer = Rc<dyn Fn(&ChatEntry) -> Option<Announcement>>;
type FooterFn = Rc<dyn Fn(&mut Window, &mut App) -> AnyElement>;

/// A message in a [`ChatThread`].
#[derive(Clone, Debug)]
pub struct ChatEntry {
    attachments: Vec<ChatAttachment>,
    author: Option<SharedString>,
    id: SharedString,
    own: bool,
    status: Option<ChatStatus>,
    text: Option<SharedString>,
    time: i64,
}

impl ChatEntry {
    /// `id` must be unique in the thread. `time` is seconds since the Unix epoch.
    pub fn new(id: impl Into<SharedString>, time: i64) -> Self {
        Self {
            attachments: Vec::new(),
            author: None,
            id: id.into(),
            own: false,
            status: None,
            text: None,
            time,
        }
    }

    pub fn attachments(mut self, attachments: impl IntoIterator<Item = ChatAttachment>) -> Self {
        self.attachments.extend(attachments);
        self
    }

    pub fn author(mut self, author: impl Into<SharedString>) -> Self {
        self.author = Some(author.into());
        self
    }

    /// Your own message: on the right, with no author.
    pub fn own(mut self, own: bool) -> Self {
        self.own = own;
        self
    }

    pub fn status(mut self, status: ChatStatus) -> Self {
        self.status = Some(status);
        self
    }

    /// Optional when the thread draws the rows with `render_message`.
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }

    pub fn id(&self) -> &SharedString {
        &self.id
    }
}

/// What `render_message` knows about the place of a message in the thread.
#[derive(Clone, Debug)]
pub struct ChatRow {
    /// Follows a message from the same author within five minutes: leave out the header.
    pub grouped: bool,
    pub index: usize,
    /// The day separator above it is already drawn by the thread.
    pub new_day: bool,
    /// The time of the message as `9:12 AM` or `09:12`.
    pub time: SharedString,
}

/// How urgently a screen reader should read a new message.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum AnnounceLevel {
    /// Waits for the reader to finish what it is saying.
    Polite,
    /// Interrupts it. Use it for errors and urgent messages.
    Assertive,
}

/// The text a screen reader says for a new message.
#[derive(Clone, Debug)]
pub struct Announcement {
    level: AnnounceLevel,
    text: SharedString,
}

impl Announcement {
    pub fn polite(text: impl Into<SharedString>) -> Self {
        Self {
            level: AnnounceLevel::Polite,
            text: text.into(),
        }
    }

    pub fn assertive(text: impl Into<SharedString>) -> Self {
        Self {
            level: AnnounceLevel::Assertive,
            text: text.into(),
        }
    }
}

/// A row after the last message, scrolling with it: a typing indicator, live status, suggestion
/// buttons or an inline panel. The thread asks for it each time it draws the row, so it takes a
/// function, not children.
pub struct ChatThreadFooter {
    render: FooterFn,
}

impl ChatThreadFooter {
    pub fn new(render: impl Fn(&mut Window, &mut App) -> AnyElement + 'static) -> Self {
        Self {
            render: Rc::new(render),
        }
    }
}

/// Fills the thread when it has no messages. Write the content yourself: an icon, text and
/// suggestion buttons. The footer still shows.
#[derive(Default)]
pub struct ChatThreadEmpty {
    children: Vec<AnyElement>,
}

impl ChatThreadEmpty {
    pub fn new() -> Self {
        Self::default()
    }
}

impl ParentElement for ChatThreadEmpty {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

enum Part {
    Footer(FooterFn),
    Empty(Vec<AnyElement>),
}

/// Either of the parts of a [`ChatThread`].
pub struct ChatThreadPart(Part);

impl From<ChatThreadFooter> for ChatThreadPart {
    fn from(footer: ChatThreadFooter) -> Self {
        Self(Part::Footer(footer.render))
    }
}

impl From<ChatThreadEmpty> for ChatThreadPart {
    fn from(empty: ChatThreadEmpty) -> Self {
        Self(Part::Empty(empty.children))
    }
}

struct State {
    announced: Option<Announcement>,
    first_id: Option<SharedString>,
    following: Rc<Cell<bool>>,
    has_footer: bool,
    list: ListState,
    messages: usize,
    new_messages: usize,
}

/// A conversation that scrolls, with day separators and grouped messages. Pair it with a composer.
/// Only the messages in view are built, so it stays fast with thousands of them.
///
/// It stays on the newest message while the reader is at the bottom, also while the last message
/// or the footer grows. A message of your own always scrolls to the end. After scrolling up the
/// thread stays put and a button takes the reader back to the end. The thread is a tab stop: the
/// arrow keys, Page Up, Page Down, Home and End scroll it.
///
/// Times and day names follow the language of the app and `utc_offset`. A screen reader hears
/// `announce`, by default "New message from {author}: text", for each new message that is not
/// your own.
#[derive(IntoElement)]
pub struct ChatThread {
    id: ElementId,
    announce: Option<Announcer>,
    empty: Option<Vec<AnyElement>>,
    footer: Option<FooterFn>,
    height: Pixels,
    label: Option<SharedString>,
    max_width: Option<Pixels>,
    messages: Rc<[ChatEntry]>,
    now: Option<i64>,
    render_message: Option<Render>,
    utc_offset: i32,
}

impl ChatThread {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            announce: None,
            empty: None,
            footer: None,
            height: px(360.0),
            label: None,
            max_width: None,
            messages: Rc::from([]),
            now: None,
            render_message: None,
            utc_offset: 0,
        }
    }

    /// The text for the screen reader, or `None` to stay quiet. Without it a message with text is
    /// read as "New message from {author}: text".
    pub fn announce(
        mut self,
        announce: impl Fn(&ChatEntry) -> Option<Announcement> + 'static,
    ) -> Self {
        self.announce = Some(Rc::new(announce));
        self
    }

    /// `ChatThreadFooter` or `ChatThreadEmpty`.
    pub fn child(mut self, part: impl Into<ChatThreadPart>) -> Self {
        match part.into().0 {
            Part::Footer(footer) => self.footer = Some(footer),
            Part::Empty(children) => self.empty = Some(children),
        }
        self
    }

    /// Sets the height of the scrolling area, inside the 1px border, as the React `height`. Default
    /// 360px.
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }

    /// Names the thread for screen readers. Default "Messages".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The widest the column of messages, day separators and footer gets. It stays centered while
    /// the scroll area and its scrollbar keep the full width.
    pub fn max_width(mut self, max_width: Pixels) -> Self {
        self.max_width = Some(max_width);
        self
    }

    /// Pass an `Rc<[ChatEntry]>` that the app keeps to avoid copying the messages on each frame.
    pub fn messages(mut self, messages: impl Into<Rc<[ChatEntry]>>) -> Self {
        self.messages = messages.into();
        self
    }

    /// Sets the current time in seconds since the Unix epoch, used for "Today" and "Yesterday".
    /// Default: the system clock.
    pub fn now(mut self, now: i64) -> Self {
        self.now = Some(now);
        self
    }

    /// Draws each row yourself, such as rich `ChatMessage` children, reply cards or step lists. The
    /// day separators and the scrolling stay. Without `text` on the entries, use this.
    pub fn render_message(
        mut self,
        render: impl Fn(&ChatEntry, &ChatRow, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.render_message = Some(Rc::new(render));
        self
    }

    /// Sets the offset of the time zone from UTC in minutes. Default 0.
    pub fn utc_offset(mut self, minutes: i32) -> Self {
        self.utc_offset = minutes;
        self
    }
}

fn system_now() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64)
}

/// Whether `entry` shares the header of the message before it, and whether it starts a new day.
fn place(entries: &[ChatEntry], index: usize, offset: i32) -> (bool, bool) {
    let Some(previous) = index.checked_sub(1).map(|before| &entries[before]) else {
        return (false, true);
    };
    let entry = &entries[index];
    let new_day =
        moments::day_number(entry.time, offset) != moments::day_number(previous.time, offset);
    let grouped = !new_day
        && entry.own == previous.own
        && entry.author == previous.author
        && entry.time - previous.time <= GROUP_WITHIN;

    (grouped, new_day)
}

fn default_announcement(entry: &ChatEntry, cx: &App) -> Option<Announcement> {
    let text = entry.text.as_ref()?;
    let author = entry.author.clone().unwrap_or_default();
    let intro = cx.text_with(Text::ExtrasChatNewMessage, &[("author", &author)]);

    Some(Announcement::polite(format!("{intro}: {text}")))
}

impl RenderOnce for ChatThread {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| {
            let list = ListState::new(0, ListAlignment::Top, px(400.0));

            list.set_follow_mode(FollowMode::Tail);

            State {
                announced: None,
                first_id: None,
                following: Rc::new(Cell::new(true)),
                has_footer: false,
                list,
                messages: 0,
                new_messages: 0,
            }
        });
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let entries = self.messages.clone();
        let offset = self.utc_offset;
        let has_footer = self.footer.is_some();
        let language = cx.global::<Strings>().language();
        let announce = self.announce.clone();

        let prepended = {
            let state = state.read(cx);

            state
                .first_id
                .as_ref()
                .filter(|_| entries.first().map(|entry| &entry.id) != state.first_id.as_ref())
                .and_then(|id| entries.iter().position(|entry| entry.id == *id))
                .filter(|&older| older > 0 && entries.len() > state.messages)
        };
        let known_messages = state.read(cx).messages + prepended.unwrap_or(0);
        let heard = (known_messages > 0 && entries.len() > known_messages)
            .then(|| {
                entries[known_messages..]
                    .iter()
                    .rev()
                    .filter(|entry| !entry.own)
                    .find_map(|entry| match &announce {
                        Some(announce) => announce(entry),
                        None => default_announcement(entry, cx),
                    })
            })
            .flatten();

        let announcement = state.update(cx, |state, _| {
            let count = entries.len();
            let first = entries.first().map(|entry| entry.id.clone());
            let mut known = state.messages;

            if let Some(older) = prepended {
                state.list.splice(0..0, older);
                known += older;
            }

            if (prepended.is_none() && first != state.first_id) || count < known {
                state.list.reset(count + usize::from(has_footer));
                state.list.set_follow_mode(FollowMode::Tail);
                state.new_messages = 0;
            } else {
                if count > known {
                    state.list.splice(known..known, count - known);

                    let added = &entries[known..];

                    if added.iter().any(|entry| entry.own) {
                        state.list.set_follow_mode(FollowMode::Tail);
                    } else if !state.list.is_following_tail() {
                        state.new_messages += added.len();
                    }
                }

                if has_footer != state.has_footer {
                    let end = state.list.item_count();

                    if has_footer {
                        state.list.splice(end..end, 1);
                    } else {
                        state.list.splice(end - 1..end, 0);
                    }
                }
            }

            state.first_id = first;
            state.messages = count;
            state.has_footer = has_footer;

            if state.list.is_following_tail() {
                state.new_messages = 0;
            }

            if heard.is_some() {
                state.announced = heard;
            }

            state.announced.clone()
        });

        let list_state = state.read(cx).list.clone();
        let new_messages = state.read(cx).new_messages;
        let sync: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (list, following) = (list_state.clone(), state.read(cx).following.clone());

            Rc::new(move |window, _| {
                let now = list.is_following_tail();

                if now != following.get() {
                    following.set(now);
                    window.refresh();
                }
            })
        };

        {
            let following = state.read(cx).following.clone();

            list_state.set_scroll_handler(move |event, window, _| {
                if event.is_following_tail != following.get() {
                    following.set(event.is_following_tail);
                    window.refresh();
                }
            });
        }

        let is_following = list_state.is_following_tail();
        let today = moments::day_number(self.now.unwrap_or_else(system_now), offset);
        let max_width = self.max_width;
        let column = move |content: AnyElement, top: Pixels, bottom: Pixels| {
            div()
                .w_full()
                .flex()
                .justify_center()
                .child(
                    div()
                        .w_full()
                        .when_some(max_width, |column, width| column.max_w(width))
                        .px(tokens::SPACE_4)
                        .pt(top)
                        .pb(bottom)
                        .child(content),
                )
                .into_any_element()
        };
        let message_count = entries.len();
        let render_message = self.render_message.clone();
        let footer = self.footer.clone();

        let rows = {
            let entries = entries.clone();

            list(list_state.clone(), move |position, window, cx| {
                if position >= message_count {
                    let content = footer
                        .as_ref()
                        .map_or_else(|| div().into_any_element(), |footer| footer(window, cx));

                    return column(content, tokens::SPACE_3, tokens::SPACE_4);
                }

                let entry = &entries[position];
                let (grouped, new_day) = place(&entries, position, offset);
                let colors = cx.theme().colors.clone();
                let density = cx.theme().density;
                let time: SharedString = moments::clock(entry.time, offset, language).into();
                let row = ChatRow {
                    grouped,
                    index: position,
                    new_day,
                    time: time.clone(),
                };
                let message = match &render_message {
                    Some(render) => render(entry, &row, window, cx),
                    None => ChatMessage::new(entry.id.clone())
                        .grouped(grouped)
                        .own(entry.own)
                        .time(time)
                        .attachments(entry.attachments.clone())
                        .when_some(entry.author.clone(), |message, author| {
                            message.author(author)
                        })
                        .when_some(entry.status, |message, status| message.status(status))
                        .children(entry.text.clone().map(|text| div().child(text)))
                        .into_any_element(),
                };
                let separator = new_day.then(|| {
                    let name = match today - moments::day_number(entry.time, offset) {
                        0 => cx.text(Text::ExtrasChatToday),
                        1 => cx.text(Text::ExtrasChatYesterday),
                        _ => moments::long_date(
                            moments::day_number(entry.time, offset),
                            today,
                            language,
                        )
                        .into(),
                    };
                    let line = || div().flex_1().h(px(1.0)).bg(colors.line);

                    div()
                        .flex()
                        .items_center()
                        .gap(tokens::SPACE_3)
                        .mb(tokens::SPACE_3)
                        .text_color(colors.ink_muted)
                        .text_size(density.text_size() - px(1.0))
                        .child(line())
                        .child(name)
                        .child(line())
                });
                let top = if position == 0 && !grouped {
                    tokens::SPACE_4
                } else {
                    tokens::SPACE_3
                };

                column(
                    div()
                        .flex()
                        .flex_col()
                        .children(separator)
                        .child(message)
                        .into_any_element(),
                    top,
                    if position + 1 == message_count && footer.is_none() {
                        tokens::SPACE_4
                    } else {
                        px(0.0)
                    },
                )
            })
            .size_full()
        };

        let drawn = sync.clone();
        let go_to_end = {
            let (list_state, focus, sync) = (list_state.clone(), focus.clone(), sync.clone());

            move |window: &mut Window, cx: &mut App| {
                list_state.set_follow_mode(FollowMode::Tail);
                focus.focus(window, cx);
                sync(window, cx);
            }
        };
        let jump = (!is_following && !entries.is_empty()).then(|| {
            let go = go_to_end.clone();
            let id = (self.id.clone(), "jump");

            div()
                .absolute()
                .right(tokens::SPACE_4)
                .bottom(tokens::SPACE_3)
                .child(if new_messages > 0 {
                    Button::new(id, cx.text_count(Text::LogViewNewEntries, new_messages))
                        .icon(IconName::ArrowDownward)
                        .on_click(move |_, window, cx| go(window, cx))
                        .into_any_element()
                } else {
                    IconButton::new(id, cx.text(Text::ExtrasChatToEnd), IconName::ArrowDownward)
                        .on_click(move |_, window, cx| go(window, cx))
                        .into_any_element()
                })
        });

        let scroll_state = list_state.clone();
        let key_focus = focus.clone();
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let label = self
            .label
            .unwrap_or_else(|| cx.text(Text::ExtrasChatMessages));
        let bar = settling_scrollbar(&self.id, &list_state, window, cx);
        let has_messages = !entries.is_empty();
        let empty = (!has_messages).then(|| {
            let footer = self.footer.clone().map(|footer| footer(window, cx));

            div()
                .size_full()
                .flex()
                .flex_col()
                .child(
                    div()
                        .flex_1()
                        .flex()
                        .flex_col()
                        .items_center()
                        .justify_center()
                        .p(tokens::SPACE_4)
                        .children(self.empty.unwrap_or_default()),
                )
                .children(footer)
        });
        let live = |role: Role, level: AnnounceLevel| {
            let text = announcement
                .as_ref()
                .filter(|announcement| announcement.level == level)
                .map(|announcement| announcement.text.clone())
                .unwrap_or_default();

            div()
                .id((
                    self.id.clone(),
                    if level == AnnounceLevel::Polite {
                        "status"
                    } else {
                        "alert"
                    },
                ))
                .role(role)
                .aria_label(text)
                .absolute()
                .size_0()
        };

        div()
            .id(self.id.clone())
            .relative()
            .flex()
            .flex_col()
            .w_full()
            .h(self.height + px(2.0))
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .child(
                div()
                    .id((self.id.clone(), "log"))
                    .role(Role::Log)
                    .aria_label(label)
                    .relative()
                    .flex_1()
                    .min_h_0()
                    .overflow_hidden()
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
                            "end" => scroll_state.set_follow_mode(FollowMode::Tail),
                            _ => return,
                        }

                        sync(window, cx);
                        let after_layout = sync.clone();
                        window.on_next_frame(move |window, cx| after_layout(window, cx));
                        cx.stop_propagation();
                    })
                    .child(if has_messages {
                        rows.into_any_element()
                    } else {
                        div().into_any_element()
                    })
                    .children(empty)
                    .child(after_draw(drawn))
                    .child(bar)
                    .when(shows_focus, |log| log.child(focus_ring(px(-1.0), cx))),
            )
            .children(jump)
            .child(live(Role::Status, AnnounceLevel::Polite))
            .child(live(Role::Alert, AnnounceLevel::Assertive))
    }
}
