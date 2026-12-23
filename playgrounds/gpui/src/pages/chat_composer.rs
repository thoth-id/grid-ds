use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Button, ButtonVariant, ChatComposer, IconButton, IconName, InputState, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Slots", view: slots },
    super::Tab { label: "States", view: states },
];

const SLOT_CAPTIONS: [&str; 4] = ["Default", "Attach", "Leading and trailing", "Custom action"];
const STATE_CAPTIONS: [&str; 4] = ["Empty", "With text", "Many lines", "Disabled"];
const STATE_TEXTS: [&str; 4] = [
    "",
    "Can you send me the copy of the bill?",
    "Line 1\nLine 2\nLine 3\nLine 4\nLine 5",
    "This conversation is closed",
];

struct Specimen {
    inputs: Vec<Entity<InputState>>,
    states: bool,
}

fn slots(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen::new(false, window, cx)).into()
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen::new(true, window, cx)).into()
}

impl Specimen {
    fn new(states: bool, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let texts = if states { STATE_TEXTS } else { [""; 4] };

        Self {
            inputs: texts.iter().map(|text| area(text, window, cx)).collect(),
            states,
        }
    }
}

impl Render for Specimen {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let muted = cx.theme().colors.ink_muted;
        let composer = |index: usize| {
            let id = if self.states { "state" } else { "slot" };

            ChatComposer::new((id, index), &self.inputs[index])
                .placeholder("Message")
                .on_send(|_, _, _| {})
        };
        let block = |index: usize, composer: ChatComposer| {
            let captions = if self.states { STATE_CAPTIONS } else { SLOT_CAPTIONS };

            div()
                .w(px(360.0))
                .child(
                    div()
                        .mb(px(8.0))
                        .text_color(muted)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .child(captions[index]),
                )
                .child(composer)
        };
        let composers = if self.states {
            [
                composer(0),
                composer(1),
                composer(2).max_rows(3),
                composer(3).disabled(true),
            ]
        } else {
            [
                composer(0),
                composer(1).on_attach(|_, _| {}),
                composer(2)
                    .leading(IconButton::new("image", "Attach image", IconName::Image).variant(ButtonVariant::Ghost))
                    .trailing(IconButton::new("mic", "Record audio", IconName::Mic).variant(ButtonVariant::Ghost)),
                composer(3).action(|_, _, _| Button::new("save", "Save draft").variant(ButtonVariant::Secondary)),
            ]
        };

        div()
            .flex()
            .flex_wrap()
            .items_start()
            .gap(tokens::SPACE_3)
            .children(composers.into_iter().enumerate().map(|(index, composer)| block(index, composer)))
    }
}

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

fn area<T: 'static>(text: &str, window: &mut Window, cx: &mut Context<T>) -> Entity<InputState> {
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
