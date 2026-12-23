use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Banner, BannerContent, BannerTone, Button};

/// A closed banner stays closed under its id, so showing it again takes a new one.
struct News {
    is_closed: bool,
    round: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| News {
        is_closed: false,
        round: 0,
    })
    .into()
}

impl Render for News {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let body = if self.is_closed {
            div()
                .flex()
                .justify_center()
                .child(
                    Button::new("again", "Show the banner again").on_click(cx.listener(
                        |news, _, _, cx| {
                            news.is_closed = false;
                            news.round += 1;
                            cx.notify();
                        },
                    )),
                )
        } else {
            div().child(
                Banner::new(("news", self.round))
                    .dismissible(true)
                    .tone(BannerTone::Info)
                    .on_close(move |_, cx| {
                        view.update(cx, |news, cx| {
                            news.is_closed = true;
                            cx.notify();
                        })
                    })
                    .child(BannerContent::new("Reports by period are here.")),
            )
        };

        body.w_full()
    }
}
