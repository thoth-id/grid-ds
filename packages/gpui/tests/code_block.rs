use gpui::{
    ClipboardItem, Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, CodeBlock, Density, Theme};
use std::time::Duration;

struct Keys(std::cell::RefCell<Vec<String>>);

impl gpui::Global for Keys {}

struct View;

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let code = (1..=40)
            .map(|n| format!("line {n}"))
            .collect::<Vec<_>>()
            .join("\n");

        div()
            .w(px(400.0))
            .on_key_down(|event, _, cx| {
                cx.global::<Keys>()
                    .0
                    .borrow_mut()
                    .push(event.keystroke.key.clone())
            })
            .child(
                CodeBlock::new("code", code)
                    .title("lines.txt")
                    .line_numbers(true)
                    .max_height(px(120.0)),
            )
    }
}

fn open(cx: &mut TestAppContext) -> &mut VisualTestContext {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        cx.set_global(Keys(Default::default()));
    });
    let (_, cx) = cx.add_window_view(|_, _| View);

    settle(cx);

    cx
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
    settle(cx);
}

fn clipboard(cx: &mut VisualTestContext) -> Option<String> {
    cx.update(|_, cx| cx.read_from_clipboard().and_then(|item| item.text()))
}

#[gpui::test]
fn copy_puts_the_code_without_line_numbers_on_the_clipboard_and_can_copy_again(
    cx: &mut TestAppContext,
) {
    let cx = open(cx);

    cx.update(|_, cx| cx.write_to_clipboard(ClipboardItem::new_string("before".into())));
    cx.simulate_click(point(px(360.0), px(18.0)), Modifiers::default());
    settle(cx);

    let copied = clipboard(cx).expect("the code was copied");
    assert!(copied.starts_with("line 1\nline 2\n"));
    assert!(copied.ends_with("line 40"));
    assert!(!copied.contains("1 line"));

    cx.update(|_, cx| cx.write_to_clipboard(ClipboardItem::new_string("after".into())));
    cx.executor().advance_clock(Duration::from_millis(1600));
    settle(cx);
    cx.simulate_click(point(px(360.0), px(18.0)), Modifiers::default());
    settle(cx);
    assert!(
        clipboard(cx).is_some_and(|text| text.starts_with("line 1")),
        "the button copies again once Copied has gone"
    );
}

#[gpui::test]
fn the_code_is_one_tab_stop_that_keeps_the_scroll_keys(cx: &mut TestAppContext) {
    let cx = open(cx);

    cx.update(|window, cx| {
        window.focus_next(cx);
        window.focus_next(cx);
    });
    settle(cx);
    press(cx, "pagedown");
    press(cx, "end");
    press(cx, "a");

    let keys = cx.update(|_, cx| cx.global::<Keys>().0.borrow().clone());
    assert_eq!(keys, ["a"], "arrow, page and edge keys stop at the code");
}
