use super::icon::Icon;
use crate::core::moments;
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::strings::{ActiveStrings, Strings};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px, relative,
};

/// A file that came with a message, drawn as a row under the text.
#[derive(Clone, Debug)]
pub struct ChatAttachment {
    href: Option<SharedString>,
    name: SharedString,
    size: Option<SharedString>,
}

impl ChatAttachment {
    pub fn new(name: impl Into<SharedString>) -> Self {
        Self {
            href: None,
            name: name.into(),
            size: None,
        }
    }

    /// Makes the row a link that opens the address in the browser.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    /// Sets the size as written, such as `184 KB`.
    pub fn size(mut self, size: impl Into<SharedString>) -> Self {
        self.size = Some(size.into());
        self
    }
}

/// Where a message of your own is on its way. `Read` is drawn in `ink`, the others in a quieter
/// tone.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ChatStatus {
    Sent,
    Delivered,
    Read,
}

/// One message: author, time, a square bubble, file rows and, for your own messages, a status icon.
/// Children are the content of the bubble. `grouped` hides the header, as `ChatThread` does for a
/// message that follows one from the same author within five minutes. The space above it is the
/// job of whatever lays the messages out.
#[derive(IntoElement)]
pub struct ChatMessage {
    id: ElementId,
    actions: Vec<AnyElement>,
    attachments: Vec<ChatAttachment>,
    author: Option<SharedString>,
    children: Vec<AnyElement>,
    grouped: bool,
    own: bool,
    status: Option<ChatStatus>,
    time: Option<SharedString>,
}

impl ChatMessage {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            attachments: Vec::new(),
            author: None,
            children: Vec::new(),
            grouped: false,
            own: false,
            status: None,
            time: None,
        }
    }

    /// Buttons for the message, such as copy, retry or feedback, in a row under the bubble on the
    /// same side. They are always visible and follow the bubble in tab order. Use ghost
    /// `IconButton`s.
    pub fn actions(mut self, actions: impl IntoIterator<Item = impl IntoElement>) -> Self {
        self.actions
            .extend(actions.into_iter().map(IntoElement::into_any_element));
        self
    }

    pub fn attachments(mut self, attachments: impl IntoIterator<Item = ChatAttachment>) -> Self {
        self.attachments.extend(attachments);
        self
    }

    /// Not shown on your own messages.
    pub fn author(mut self, author: impl Into<SharedString>) -> Self {
        self.author = Some(author.into());
        self
    }

    pub fn grouped(mut self, grouped: bool) -> Self {
        self.grouped = grouped;
        self
    }

    /// Aligns the message to the right on `surface-pressed`.
    pub fn own(mut self, own: bool) -> Self {
        self.own = own;
        self
    }

    pub fn status(mut self, status: ChatStatus) -> Self {
        self.status = Some(status);
        self
    }

    /// Sets the time as written, shown in Mono.
    pub fn time(mut self, time: impl Into<SharedString>) -> Self {
        self.time = Some(time.into());
        self
    }

    /// Sets the time from seconds since the Unix epoch and the offset of the time zone in minutes,
    /// as `9:12 AM` or `09:12` by the language of the app.
    pub fn time_at(self, seconds: i64, utc_offset_minutes: i32, cx: &App) -> Self {
        self.time(moments::clock(
            seconds,
            utc_offset_minutes,
            cx.global::<Strings>().language(),
        ))
    }
}

impl ParentElement for ChatMessage {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

fn attachment_row(
    id: ElementId,
    attachment: ChatAttachment,
    first: bool,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement {
    let focus = window
        .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
        .read(cx)
        .clone();
    let theme = cx.theme();
    let colors = theme.colors.clone();
    let mono = px(12.0);
    let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let href = attachment.href.clone();

    div()
        .id(id)
        .relative()
        .flex()
        .items_center()
        .gap(tokens::SPACE_2)
        .px(tokens::SPACE_2)
        .py(tokens::SPACE_1)
        .when(!first, |row| row.mt(px(-1.0)))
        .border_1()
        .border_color(colors.line_strong)
        .bg(colors.bg)
        .text_color(colors.ink)
        .when_some(href, |row, href| {
            row.role(Role::Link)
                .aria_label(attachment.name.clone())
                .track_focus(&focus.tab_stop(true))
                .cursor_pointer()
                .hover(|style| style.bg(colors.surface_hover))
                .on_click(move |_, _, cx| cx.open_url(&href))
        })
        .child(Icon::new(IconName::Description))
        .child(div().min_w_0().truncate().child(attachment.name))
        .children(attachment.size.map(|size| {
            div()
                .flex_none()
                .text_color(colors.ink_muted)
                .font_family(tokens::FONT_MONO)
                .text_size(mono)
                .child(size)
        }))
        .when(shows_focus, |row| row.child(focus_ring(px(1.0), cx)))
}

impl RenderOnce for ChatMessage {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let (colors, density) = (theme.colors.clone(), theme.density);
        let own = self.own;
        let has_header = !self.grouped && (self.author.is_some() || self.time.is_some());
        let status = self.status.filter(|_| own).map(|status| {
            let (icon, label) = match status {
                ChatStatus::Sent => (IconName::Check, Text::ExtrasChatSent),
                ChatStatus::Delivered => (IconName::DoneAll, Text::ExtrasChatDelivered),
                ChatStatus::Read => (IconName::DoneAll, Text::ExtrasChatRead),
            };

            div()
                .id((self.id.clone(), "status"))
                .role(Role::Status)
                .aria_label(cx.text(label))
                .flex()
                .justify_end()
                .mt(px(2.0))
                .text_color(if status == ChatStatus::Read {
                    colors.ink
                } else {
                    colors.ink_muted
                })
                .child(Icon::new(icon).size(px(14.0)))
        });
        let attachments = self.attachments.len();
        let has_content = !self.children.is_empty();
        let mut rows = Vec::new();

        for (index, attachment) in self.attachments.into_iter().enumerate() {
            rows.push(
                attachment_row(
                    (self.id.clone(), format!("file-{index}")).into(),
                    attachment,
                    index == 0,
                    window,
                    cx,
                )
                .into_any_element(),
            );
        }

        let files = (attachments > 0).then(|| {
            div()
                .flex()
                .flex_col()
                .when(has_content, |files| files.mt(tokens::SPACE_2))
                .children(rows)
        });
        let has_bubble = has_content || files.is_some();
        let author = self.author.filter(|_| !own);

        div()
            .id(self.id)
            .flex()
            .flex_col()
            .gap(px(2.0))
            .max_w(relative(0.8))
            .when(self.grouped, |message| {
                message.mt(px(2.0) - tokens::SPACE_3)
            })
            .when(own, |message| message.self_end().items_end())
            .when(!own, |message| message.items_start())
            .text_size(density.text_size())
            .line_height(density.line_height())
            .when(has_header, |message| {
                message.child(
                    div()
                        .flex()
                        .items_baseline()
                        .gap(tokens::SPACE_2)
                        .children(
                            author.map(|author| {
                                div().font_weight(FontWeight::SEMIBOLD).child(author)
                            }),
                        )
                        .children(self.time.map(|time| {
                            div()
                                .text_color(colors.ink_muted)
                                .font_family(tokens::FONT_MONO)
                                .text_size(px(12.0))
                                .child(time)
                        })),
                )
            })
            .when(has_bubble, |message| {
                message.child(
                    div()
                        .max_w_full()
                        .px(tokens::SPACE_3)
                        .py(tokens::SPACE_2)
                        .border_1()
                        .border_color(colors.line)
                        .bg(if own {
                            colors.surface_pressed
                        } else {
                            colors.surface
                        })
                        .children(self.children)
                        .children(files)
                        .children(status),
                )
            })
            .when(!self.actions.is_empty(), |message| {
                message.child(
                    div()
                        .flex()
                        .items_center()
                        .gap(tokens::SPACE_1)
                        .children(self.actions),
                )
            })
    }
}
