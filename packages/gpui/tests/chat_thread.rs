use gpui::{
    Context, IntoElement, Modifiers, Render, ScrollDelta, ScrollEvent, TestAppContext, TouchPhase,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, ChatEntry, ChatThread, ChatThreadEmpty, ChatThreadFooter, Density, Theme,
};
use std::cell::{Cell, RefCell};
use std::collections::BTreeSet;
use std::rc::Rc;

const NOW: i64 = 1_700_049_600;

struct View {
    built: Rc<RefCell<BTreeSet<usize>>>,
    messages: Rc<[ChatEntry]>,
    footer: bool,
    footer_calls: Rc<Cell<usize>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let built = self.built.clone();
        let footer_calls = self.footer_calls.clone();
        let thread = ChatThread::new("thread")
            .messages(self.messages.clone())
            .now(NOW)
            .height(px(300.0))
            .render_message(move |_, row, _, _| {
                built.borrow_mut().insert(row.index);

                let lines = 1 + row.index % 4;

                div()
                    .h(px(20.0 * lines as f32))
                    .child("message")
                    .into_any_element()
            });

        div().w(px(500.0)).child(if self.footer {
            thread
                .child(ChatThreadEmpty::new().child("nothing yet"))
                .child(ChatThreadFooter::new(move |_, _| {
                    footer_calls.set(footer_calls.get() + 1);

                    div().h(px(30.0)).child("typing").into_any_element()
                }))
        } else {
            thread
        })
    }
}

fn messages(count: usize) -> Rc<[ChatEntry]> {
    (0..count)
        .map(|index| {
            ChatEntry::new(format!("m{index}"), NOW - 3_600 + index as i64 * 400)
                .author("Marina")
                .own(index % 7 == 3)
                .text("hello")
        })
        .collect()
}

fn open(
    cx: &mut TestAppContext,
    count: usize,
) -> (
    Rc<RefCell<BTreeSet<usize>>>,
    gpui::Entity<View>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let built = Rc::new(RefCell::new(BTreeSet::new()));
    let (view, cx) = cx.add_window_view({
        let built = built.clone();
        move |_, _| View {
            built,
            messages: messages(count),
            footer: false,
            footer_calls: Rc::default(),
        }
    });

    settle(cx);

    (built, view, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..4 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn scroll(cx: &mut VisualTestContext, dy: f32) {
    cx.simulate_event(ScrollEvent {
        position: point(px(100.0), px(100.0)),
        delta: ScrollDelta::Pixels(point(px(0.0), px(dy))),
        modifiers: Modifiers::default(),
        touch_phase: TouchPhase::Moved,
        source: Default::default(),
    });
    settle(cx);
}

#[gpui::test]
fn only_the_messages_in_view_are_built_and_the_thread_starts_at_the_end(cx: &mut TestAppContext) {
    let (built, _, _) = open(cx, 5_000);
    let built = built.borrow();

    assert!(built.len() < 60, "built {} of 5000", built.len());
    assert!(built.contains(&4_999), "the newest message is in view");
    assert!(!built.contains(&0));
}

#[gpui::test]
fn a_new_message_keeps_the_thread_at_the_end_until_the_reader_scrolls_up(cx: &mut TestAppContext) {
    let (built, view, cx) = open(cx, 200);

    view.update(cx, |view, cx| {
        view.messages = messages(201);
        cx.notify();
    });
    settle(cx);
    assert!(
        built.borrow().contains(&200),
        "pinned: the new message is built"
    );

    scroll(cx, 600.0);
    built.borrow_mut().clear();
    settle(cx);
    assert!(
        !built.borrow().contains(&200),
        "scrolled up: the end is out of view"
    );

    view.update(cx, |view, cx| {
        view.messages = messages(202);
        cx.notify();
    });
    built.borrow_mut().clear();
    settle(cx);
    assert!(
        !built.borrow().contains(&201),
        "the reader stays where they were when a message arrives"
    );
}

#[gpui::test]
fn the_footer_scrolls_with_the_messages_and_still_shows_when_there_are_none(
    cx: &mut TestAppContext,
) {
    let (_, view, cx) = open(cx, 0);

    view.update(cx, |view, cx| {
        view.footer = true;
        cx.notify();
    });
    settle(cx);
    assert!(
        view.read_with(cx, |view, _| view.footer_calls.get()) > 0,
        "empty thread"
    );

    view.update(cx, |view, cx| {
        view.footer_calls.set(0);
        view.messages = messages(3);
        cx.notify();
    });
    settle(cx);
    assert!(
        view.read_with(cx, |view, _| view.footer_calls.get()) > 0,
        "thread with messages"
    );
}

#[gpui::test]
fn a_message_of_your_own_brings_the_reader_back_to_the_end(cx: &mut TestAppContext) {
    let (built, view, cx) = open(cx, 200);

    scroll(cx, 600.0);
    view.update(cx, |view, cx| {
        view.messages = messages(207);
        cx.notify();
    });
    built.borrow_mut().clear();
    settle(cx);
    assert!(
        built.borrow().contains(&206),
        "message 206 is own: the end is in view"
    );
}

#[gpui::test]
fn older_messages_added_above_keep_the_reader_on_the_same_message(cx: &mut TestAppContext) {
    let (built, view, cx) = open(cx, 200);

    scroll(cx, 600.0);
    built.borrow_mut().clear();
    settle(cx);
    let before: BTreeSet<usize> = built.borrow().iter().map(|index| index + 20).collect();
    assert!(!before.is_empty());

    view.update(cx, |view, cx| {
        let older = (0..20).map(|index| {
            ChatEntry::new(format!("older{index}"), NOW - 7_200 + index as i64)
                .author("Marina")
                .text("hello")
        });

        view.messages = older.chain(messages(200).iter().cloned()).collect();
        cx.notify();
    });
    built.borrow_mut().clear();
    settle(cx);

    assert_eq!(*built.borrow(), before);
}
