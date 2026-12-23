use gpui::{App, IntoElement, Window};
use grid_gpui::{ActionResult, Button, Confirm};
use std::time::Duration;

fn send(_window: &mut Window, cx: &mut App) -> ActionResult {
    ActionResult::Wait(cx.spawn(async move |cx| {
        cx.background_executor()
            .timer(Duration::from_millis(800))
            .await;

        Err("The server did not answer.".into())
    }))
}

pub fn example() -> impl IntoElement {
    Confirm::new(
        "send",
        "Send the invoice?",
        "The invoice goes to billing@acme.com.",
    )
    .action_label("Send invoice")
    .on_action(send)
    .trigger(Button::new("send-button", "Send invoice"))
}
