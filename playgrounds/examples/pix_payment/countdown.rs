use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{PixPayload, PixPayment, PixStatus};
use std::time::{Duration, Instant};

struct Countdown {
    expires_at: Option<Instant>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Countdown { expires_at: None }).into()
}

impl Render for Countdown {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let code =
            PixPayload::new("pagamentos@example.com", "Example Store", "São Paulo").amount(89.0);
        let payment = PixPayment::new("countdown", code).on_regenerate(move |_, cx| {
            let expires_at = cx.background_executor().now() + Duration::from_secs(15 * 60);

            view.update(cx, |view, cx| {
                view.expires_at = Some(expires_at);
                cx.notify();
            })
        });

        div().w_full().max_w(px(720.0)).child(match self.expires_at {
            Some(expires_at) => payment.expires_at(expires_at),
            None => payment.status(PixStatus::Expired),
        })
    }
}
