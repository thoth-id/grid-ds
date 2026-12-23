use gpui::{App, IntoElement};
use grid_gpui::{Button, Toast, Tone};
use std::time::Duration;

fn upload(cx: &mut App) {
    let id = Toast::show(cx, Toast::new("Uploading report.pdf").persistent());

    cx.spawn(async move |cx| {
        cx.background_executor().timer(Duration::from_secs(2)).await;
        cx.update(|cx| {
            Toast::close(cx, id);
            Toast::show(cx, Toast::new("Upload finished").tone(Tone::Success));
        });
    })
    .detach();
}

pub fn example() -> impl IntoElement {
    Button::new("upload", "Upload report").on_click(|_, _, cx| upload(cx))
}
