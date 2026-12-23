use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ChatComposer, IconButton, IconName, InputState, tokens};

struct SlotsAroundTheBox {
    draft: Entity<InputState>,
    last: SharedString,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let draft = cx.new(|cx| InputState::multi_line(window, cx));

    cx.new(|_| SlotsAroundTheBox {
        draft,
        last: "nothing".into(),
    })
    .into()
}

impl Render for SlotsAroundTheBox {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let run = |action: &'static str| {
            let view = view.clone();

            move |_: &gpui::ClickEvent, _: &mut Window, cx: &mut App| {
                view.update(cx, |page, cx| {
                    page.last = action.into();
                    cx.notify();
                })
            }
        };
        let (attach, send) = (view.clone(), view.clone());
        let composer = ChatComposer::new("slots", &self.draft)
            .label("Reply to Camila")
            .placeholder("Reply to Camila")
            .on_attach(move |_, cx| {
                attach.update(cx, |page, cx| {
                    page.last = "Attach".into();
                    cx.notify();
                })
            })
            .on_send(move |text, _, cx| {
                send.update(cx, |page, cx| {
                    page.last = text;
                    cx.notify();
                })
            })
            .leading(
                IconButton::new("link", "Add a link", IconName::Public).on_click(run("Add a link")),
            )
            .trailing(
                IconButton::new("audio", "Record audio", IconName::Mic)
                    .on_click(run("Record audio")),
            );

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(composer)
            .child(format!("Last action: {}", self.last))
    }
}
