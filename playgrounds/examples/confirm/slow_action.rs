use gpui::{App, IntoElement, Window};
use grid_gpui::{ActionResult, Button, Confirm};
use std::time::Duration;

fn archive(_window: &mut Window, cx: &mut App) -> ActionResult {
    ActionResult::Wait(cx.spawn(async move |cx| {
        cx.background_executor()
            .timer(Duration::from_millis(1500))
            .await;

        Ok(())
    }))
}

pub fn example() -> impl IntoElement {
    Confirm::new(
        "archive",
        "Archive project?",
        "The project leaves the list of active projects.",
    )
    .action_label("Archive")
    .on_action(archive)
    .trigger(Button::new("archive-button", "Archive"))
}
