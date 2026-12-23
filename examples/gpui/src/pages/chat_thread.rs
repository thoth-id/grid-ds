use super::{caption, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Announcement, Button, ChatAttachment, ChatComposer, ChatEntry, ChatMessage,
    ChatStatus, ChatThread, ChatThreadEmpty, ChatThreadFooter, Icon, IconName, InputState, Size,
    tokens,
};
use std::rc::Rc;
use std::time::Duration;

const NOW: i64 = 1_700_049_600;
const DAY: i64 = 86_400;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "States", view: states },
];

fn thread() -> Vec<ChatEntry> {
    vec![
        ChatEntry::new("1", at(1, 17, 40))
            .author("Marina Souza")
            .text("Good afternoon! Has order PED-4821 left for delivery?"),
        ChatEntry::new("2", at(1, 17, 44))
            .own(true)
            .status(ChatStatus::Read)
            .text("Good afternoon, Marina. It left the distribution center this morning."),
        ChatEntry::new("3", at(1, 17, 45))
            .own(true)
            .status(ChatStatus::Read)
            .text("It should arrive tomorrow by 6 pm."),
        ChatEntry::new("4", at(0, 9, 12)).author("Marina Souza").text("Perfect, thanks!"),
        ChatEntry::new("5", at(0, 9, 13))
            .author("Marina Souza")
            .text("Can you send me the invoice?"),
        ChatEntry::new("6", at(0, 9, 20))
            .own(true)
            .status(ChatStatus::Delivered)
            .text("Sure, it is attached.")
            .attachments([ChatAttachment::new("invoice-4821.pdf").size("184 KB").href("#")]),
    ]
}

fn block(text: &'static str, chat: ChatThread, cx: &App) -> Div {
    div().w(px(360.0)).child(caption(text, cx)).child(chat)
}

fn messages(range: std::ops::Range<usize>) -> Rc<[ChatEntry]> {
    thread()[range].to_vec().into()
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let chat = |id: &'static str| {
                ChatThread::new(id).messages(messages(2..6)).now(NOW).height(px(220.0))
            };

            row().items_start().gap(tokens::SPACE_3).children([
                block("Full width", chat("full"), cx),
                block("Max width 240", chat("narrow").max_width(px(240.0)), cx),
            ])
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let muted = cx.theme().colors.ink_muted;
            let empty = ChatThread::new("empty").now(NOW).height(px(180.0)).child(
                ChatThreadEmpty::new()
                    .child(Icon::new(IconName::ChatBubble))
                    .child(div().mt(px(4.0)).mb(px(8.0)).child("No conversations yet"))
                    .child(Button::new("start", "Start a conversation").size(Size::Sm)),
            );
            let footer = ChatThread::new("footer")
                .messages(messages(3..5))
                .now(NOW)
                .height(px(220.0))
                .child(ChatThreadFooter::new(move |_, _| {
                    div()
                        .flex()
                        .flex_col()
                        .gap(tokens::SPACE_2)
                        .child(div().text_color(muted).child("Marina is typing..."))
                        .child(
                            div()
                                .flex()
                                .gap(tokens::SPACE_2)
                                .child(Button::new("copy", "Send the copy").size(Size::Sm))
                                .child(Button::new("agent", "Talk to an agent").size(Size::Sm)),
                        )
                        .into_any_element()
                }));
            let scrolling = ChatThread::new("scrolling").messages(messages(0..6)).now(NOW).height(px(160.0));

            row().items_start().gap(tokens::SPACE_3).children([
                block("Empty", empty, cx),
                block("Footer", footer, cx),
                block("Scrolling", scrolling, cx),
            ])
        },
        cx,
    )
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    draft: Entity<InputState>,
    messages: Vec<ChatEntry>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            draft: cx.new(|cx| InputState::multi_line(window, cx)),
            messages: thread(),
        }
    }
}

fn at(days_ago: i64, hour: i64, minute: i64) -> i64 {
    NOW - NOW % DAY - days_ago * DAY + hour * 3_600 + minute * 60
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let messages: Rc<[ChatEntry]> = self.messages.clone().into();
        let page = cx.entity();
        let steps: Rc<[ChatEntry]> = Rc::from([
            ChatEntry::new("a", at(0, 10, 2)).author("Assistant").text("Found 2 open bills."),
            ChatEntry::new("b", at(0, 10, 2)),
            ChatEntry::new("c", at(0, 10, 3)).author("Assistant").text("Copy issued. Due on the 10th."),
        ]);
        let muted = colors.ink_muted;

        let chat = ChatThread::new("chat")
            .messages(messages)
            .now(NOW)
            .height(px(300.0))
            .child(ChatThreadFooter::new(move |_, _| {
                div()
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_2)
                    .child(div().text_color(muted).child("Marina is typing..."))
                    .child(
                        div()
                            .flex()
                            .gap(px(12.0))
                            .child(Button::new("copy", "Send the copy").size(Size::Sm))
                            .child(Button::new("agent", "Talk to an agent").size(Size::Sm)),
                    )
                    .into_any_element()
            }));
        let composer = ChatComposer::new("composer", &self.draft)
            .on_attach(|_, _| {})
            .on_send(move |text, _, cx| {
                page.update(cx, |page, cx| {
                    let index = page.messages.len();
                    let minute = 30 + index as i64;

                    page.messages.push(
                        ChatEntry::new(format!("sent-{index}"), at(0, 9, minute))
                            .own(true)
                            .status(ChatStatus::Sent)
                            .text(text),
                    );
                    cx.notify();
                    // The server confirms delivery a moment later, as in the React preview.
                    cx.spawn(async move |page, cx| {
                        cx.background_executor().timer(Duration::from_millis(300)).await;
                        page.update(cx, |page, cx| {
                            if let Some(entry) = page.messages.get_mut(index) {
                                *entry = entry.clone().status(ChatStatus::Delivered);
                                cx.notify();
                            }
                        })
                        .ok();
                    })
                    .detach();
                });
            });
        let rich = ChatThread::new("rich")
            .messages(steps)
            .now(NOW)
            .height(px(220.0))
            .max_width(px(440.0))
            .announce(|entry| Some(Announcement::assertive(format!("Assistant: {}", entry.id()))))
            .render_message(move |entry, row, _, _| {
                if entry.id().as_ref() == "b" {
                    return div()
                        .pl(px(5.0))
                        .text_color(muted)
                        .child("1. Find bills")
                        .child("2. Issue the copy")
                        .into_any_element();
                }

                ChatMessage::new(entry.id().clone())
                    .author("Assistant")
                    .time(row.time.clone())
                    .grouped(row.grouped)
                    .child(if entry.id().as_ref() == "a" {
                        "Found 2 open bills."
                    } else {
                        "Copy issued. Due on the 10th."
                    })
                    .into_any_element()
            });
        let blank = ChatThread::new("blank").height(px(160.0)).child(
            ChatThreadEmpty::new()
                .child(Icon::new(IconName::ChatBubble))
                .child(div().mt(px(4.0)).mb(px(8.0)).child("No conversations yet"))
                .child(Button::new("start", "Start a conversation").size(Size::Sm)),
        );

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .max_w(px(560.0))
            .child(div().child(chat).child(composer))
            .child(rich)
            .child(blank)
    }
}
