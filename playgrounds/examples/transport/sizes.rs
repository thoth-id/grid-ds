use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Size, Transport, TransportControl, tokens};

const PLAYERS: [(&str, Size); 3] = [
    ("Small player", Size::Sm),
    ("Medium player", Size::Md),
    ("Large player", Size::Lg),
];

struct Sizes {
    looping: [bool; 3],
    playing: [bool; 3],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sizes {
        looping: [false; 3],
        playing: [false; 3],
    })
    .into()
}

impl Render for Sizes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let players = PLAYERS.into_iter().enumerate().map(|(index, (label, size))| {
            let (on_loop, on_playing) = (view.clone(), view.clone());

            Transport::new(label)
                .label(label)
                .controls([TransportControl::Loop])
                .size(size)
                .looping(self.looping[index])
                .playing(self.playing[index])
                .on_loop_change(move |looping, _, cx| {
                    on_loop.update(cx, |page, cx| {
                        page.looping[index] = looping;
                        cx.notify();
                    })
                })
                .on_playing_change(move |playing, _, cx| {
                    on_playing.update(cx, |page, cx| {
                        page.playing[index] = playing;
                        cx.notify();
                    })
                })
        });

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .children(players)
    }
}
