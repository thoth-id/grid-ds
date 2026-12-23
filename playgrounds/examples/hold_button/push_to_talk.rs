use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{HoldButton, HoldHow, IconName, tokens};

struct Talk {
    is_live: bool,
    last: Option<HoldHow>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Talk {
        is_live: false,
        last: None,
    })
    .into()
}

impl Render for Talk {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let state = if self.is_live { "Live" } else { "Muted" };
        let last = match self.last {
            Some(HoldHow::Press) => "press",
            Some(HoldHow::Latch) => "latch",
            Some(HoldHow::Hold) => "hold",
            Some(HoldHow::Cancel) => "cancel",
            None => "none",
        };

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_2)
            .child(
                HoldButton::new("talk", "Talk")
                    .icon(IconName::Mic)
                    .pressed_icon(IconName::GraphicEq)
                    .pressed(self.is_live)
                    .on_pressed_change(move |pressed, how, _, cx| {
                        view.update(cx, |talk, cx| {
                            talk.is_live = pressed;
                            talk.last = Some(how);
                            cx.notify();
                        })
                    }),
            )
            .child(format!("{state}, last change: {last}"))
            .child("Hold Space or Enter to talk. A quick press latches it.")
    }
}
