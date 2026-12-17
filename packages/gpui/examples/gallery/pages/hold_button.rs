use super::bar_chart::caption;
use super::knob::{Bench, bench};
use super::row;
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{ButtonVariant, HoldButton, HoldHow, IconName, Size};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, _, cx| {
            let last = page.number("last", 0.0) as usize;
            let on = page.flag("talk", false);
            let record = page.flag("record", false);
            let latched = page.flag("latched", true);
            let (talk_on, talk_state) = (Bench::store_flag(handle, "talk"), Bench::store(handle, "last"));
            let record_on = Bench::store_flag(handle, "record");
            let latched_on = Bench::store_flag(handle, "latched");
            let text = [
                "Tap to latch, hold to talk. Last change: none",
                "Tap to latch, hold to talk. Last change: on (press)",
                "Tap to latch, hold to talk. Last change: on (latch)",
                "Tap to latch, hold to talk. Last change: off (hold)",
                "Tap to latch, hold to talk. Last change: off (cancel)",
                "Tap to latch, hold to talk. Last change: off (latch)",
            ];

            div()
                .child(caption(text[last], cx))
                .child(
                    row()
                        .child(
                            HoldButton::new("talk", "Talk")
                                .icon(IconName::Mic)
                                .pressed(on)
                                .on_pressed_change(move |pressed, how, window, cx| {
                                    talk_on(pressed, window, cx);
                                    talk_state(
                                        match (pressed, how) {
                                            (true, HoldHow::Press) => 1.0,
                                            (true, _) => 2.0,
                                            (false, HoldHow::Hold) => 3.0,
                                            (false, HoldHow::Cancel) => 4.0,
                                            (false, _) => 5.0,
                                        },
                                        window,
                                        cx,
                                    );
                                }),
                        )
                        .child(
                            HoldButton::new("primary", "Talk")
                                .icon(IconName::Mic)
                                .variant(ButtonVariant::Primary)
                                .pressed(latched)
                                .on_pressed_change(move |pressed, _, window, cx| {
                                    latched_on(pressed, window, cx)
                                }),
                        )
                        .child(
                            HoldButton::new("record", "Record")
                                .icon(IconName::FiberManualRecord)
                                .size(Size::Sm)
                                .release_delay(400.0)
                                .pressed(record)
                                .on_pressed_change(move |pressed, _, window, cx| {
                                    record_on(pressed, window, cx)
                                }),
                        )
                        .child(
                            HoldButton::new("off", "Talk")
                                .icon(IconName::Mic)
                                .disabled(true),
                        ),
                )
        },
        cx,
    )
}
