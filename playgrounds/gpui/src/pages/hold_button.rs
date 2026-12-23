use super::knob::{Bench, bench};
use super::{caption, matrix, row, size, still, tone};
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{HoldButton, HoldButtonVariant, HoldHow, IconName, Size};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

const VARIANTS: [HoldButtonVariant; 2] = [HoldButtonVariant::Secondary, HoldButtonVariant::Ghost];

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["secondary", "ghost"], &["neutral", "danger"], cx, |row, col| {
                HoldButton::new(("variant", row * 2 + col), "Talk")
                    .icon(IconName::Mic)
                    .variant(VARIANTS[col])
                    .tone(tone(row))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["idle", "pressed"], cx, |row, col| {
                HoldButton::new(("size", row * 3 + col), "Talk")
                    .icon(IconName::Mic)
                    .size(size(col))
                    .pressed(row == 1)
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["idle", "pressed", "disabled"], &["secondary", "ghost"], cx, |row, col| {
                HoldButton::new(("state", row * 3 + col), "Talk")
                    .icon(IconName::Mic)
                    .variant(VARIANTS[row])
                    .pressed(col == 1)
                    .disabled(col == 2)
                    .into_any_element()
            })
        },
        cx,
    )
}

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
                                .pressed_icon(IconName::GraphicEq)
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
