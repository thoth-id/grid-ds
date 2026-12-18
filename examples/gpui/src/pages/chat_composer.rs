use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Button, ButtonVariant, ChatComposer, IconButton, IconName, InputState, tokens,
};

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    busy: bool,
    sent: usize,
    invoice: Entity<InputState>,
    ask: Entity<InputState>,
    no_send: Entity<InputState>,
    draft: Entity<InputState>,
}

fn area(text: &str, window: &mut Window, cx: &mut Context<Page>) -> Entity<InputState> {
    cx.new(|cx| InputState::multi_line(window, cx).with_value(text, window, cx))
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            busy: false,
            sent: 0,
            invoice: area("Can you send me the copy of the bill?\nIt is due on the 10th.", window, cx),
            ask: area("", window, cx),
            no_send: area("Without a send handler you can type, but nothing is sent", window, cx),
            draft: area("", window, cx),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (counter, start, stop) = (page.clone(), page.clone(), page.clone());
        let ask = self.ask.clone();
        let busy = self.busy;
        let muted = cx.theme().colors.ink_muted;
        let summary = if self.sent > 0 {
            format!("Sent: {}", self.sent)
        } else {
            "Enter sends, Shift+Enter breaks the line.".to_string()
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .max_w(px(520.0))
            .child(
                ChatComposer::new("invoice", &self.invoice)
                    .on_attach(|_, _| {})
                    .on_send(move |_, _, cx| {
                        counter.update(cx, |page, cx| {
                            page.sent += 1;
                            cx.notify();
                        });
                    }),
            )
            .child(
                ChatComposer::new("ask", &self.ask)
                    .placeholder("Ask anything")
                    .leading(IconButton::new("image", "Attach image", IconName::Image).variant(ButtonVariant::Ghost))
                    .trailing(IconButton::new("mic", "Record audio", IconName::Mic).variant(ButtonVariant::Ghost))
                    .on_send(move |_, _, cx| {
                        start.update(cx, |page, cx| {
                            page.busy = true;
                            cx.notify();
                        });
                    })
                    .action(move |context, _, _| {
                        if busy {
                            let stop = stop.clone();
                            let ask = ask.clone();

                            IconButton::new("stop", "Stop", IconName::Stop)
                                .variant(ButtonVariant::Primary)
                                .on_click(move |_, window, cx| {
                                    stop.update(cx, |page, cx| {
                                        page.busy = false;
                                        cx.notify();
                                    });
                                    ask.update(cx, |state, cx| state.focus(window, cx));
                                })
                        } else {
                            IconButton::new("go", "Send message", IconName::ArrowUpward)
                                .variant(ButtonVariant::Primary)
                                .disabled(context.empty)
                                .on_click(move |_, window, cx| context.send(window, cx))
                        }
                    }),
            )
            .child(ChatComposer::new("no-send", &self.no_send))
            .child(
                ChatComposer::new("draft", &self.draft)
                    .placeholder("Draft")
                    .on_send(|_, _, _| {})
                    .action(|_, _, _| Button::new("save", "Save draft").variant(ButtonVariant::Secondary)),
            )
            .child(div().text_color(muted).child(summary))
    }
}
