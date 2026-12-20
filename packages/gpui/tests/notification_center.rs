use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, NotificationCenter, NotificationFilter, NotificationItem, OpenHandle,
    Theme,
};
use std::cell::RefCell;
use std::rc::Rc;

const NOW: i64 = 1_700_049_600;

#[derive(Default)]
struct Seen {
    loads: RefCell<usize>,
    read: RefCell<Vec<String>>,
    selected: RefCell<Vec<String>>,
    unread: RefCell<Vec<String>>,
}

struct View {
    filter: NotificationFilter,
    handle: OpenHandle,
    infinite: bool,
    seen: Rc<Seen>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let seen = self.seen.clone();
        let items: Rc<[NotificationItem]> = Rc::from([
            NotificationItem::new("1", "First", NOW - 60).body("one"),
            NotificationItem::new("2", "Second", NOW - 120),
            NotificationItem::new("3", "Third", NOW - 180).read(true),
        ]);
        let (read, unread, select, load) = (seen.clone(), seen.clone(), seen.clone(), seen);

        div().w(px(900.0)).h(px(700.0)).child(
            NotificationCenter::new("center")
                .handle(&self.handle)
                .items(items)
                .now(NOW)
                .filter(self.filter)
                .infinite(self.infinite)
                .on_load_more(move |_, _| *load.loads.borrow_mut() += 1)
                .on_read(move |id: &SharedString, _, _| read.read.borrow_mut().push(id.to_string()))
                .on_unread(move |id: &SharedString, _, _| {
                    unread.unread.borrow_mut().push(id.to_string())
                })
                .on_select(move |item, _, _| {
                    select.selected.borrow_mut().push(item.id().to_string())
                }),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    filter: NotificationFilter,
    infinite: bool,
) -> (Rc<Seen>, OpenHandle, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let seen = Rc::new(Seen::default());
    let handle = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let (seen, handle) = (seen.clone(), handle.clone());

        move |_, _| View {
            filter,
            handle,
            infinite,
            seen,
        }
    });

    settle(cx);
    cx.update(|window, cx| {
        window.activate_window();
        handle.open(window, cx);
    });
    settle(cx);

    (seen, handle, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..4 {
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

fn is_open(handle: &OpenHandle, cx: &mut VisualTestContext) -> bool {
    cx.update(|_, cx| handle.is_open(cx))
}

#[gpui::test]
fn opening_puts_focus_on_the_first_item_and_right_reaches_its_mark_button(cx: &mut TestAppContext) {
    let (seen, _, cx) = open(cx, NotificationFilter::All, false);

    press(cx, "right");
    press(cx, "enter");
    assert_eq!(*seen.read.borrow(), ["1"]);
    assert!(
        seen.selected.borrow().is_empty(),
        "the button does not select the item"
    );

    press(cx, "left");
    press(cx, "down");
    press(cx, "right");
    press(cx, "enter");
    assert_eq!(*seen.read.borrow(), ["1", "2"]);
}

#[gpui::test]
fn a_read_item_offers_to_mark_it_unread(cx: &mut TestAppContext) {
    let (seen, _, cx) = open(cx, NotificationFilter::All, false);

    press(cx, "end");
    press(cx, "right");
    press(cx, "enter");
    assert_eq!(*seen.unread.borrow(), ["3"]);
}

#[gpui::test]
fn enter_selects_the_item_and_closes_the_panel(cx: &mut TestAppContext) {
    let (seen, handle, cx) = open(cx, NotificationFilter::All, false);

    press(cx, "down");
    press(cx, "enter");
    assert_eq!(*seen.selected.borrow(), ["2"]);
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn escape_closes_the_panel(cx: &mut TestAppContext) {
    let (_, handle, cx) = open(cx, NotificationFilter::All, false);

    assert!(is_open(&handle, cx));
    press(cx, "escape");
    assert!(!is_open(&handle, cx));
}

#[gpui::test]
fn the_unread_filter_hides_read_items(cx: &mut TestAppContext) {
    let (seen, _, cx) = open(cx, NotificationFilter::Unread, false);

    press(cx, "end");
    press(cx, "enter");
    assert_eq!(
        *seen.selected.borrow(),
        ["2"],
        "the last item in view is the last unread one"
    );
}

#[gpui::test]
fn an_infinite_list_asks_for_more_once_its_end_is_in_view(cx: &mut TestAppContext) {
    let (seen, _, cx) = open(cx, NotificationFilter::All, true);

    settle(cx);
    assert_eq!(*seen.loads.borrow(), 1);
}

#[gpui::test]
fn a_narrow_window_opens_a_sheet_that_escape_closes(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let (_, cx) = cx.add_window_view({
        let handle = handle.clone();

        move |_, _| View {
            filter: NotificationFilter::All,
            handle,
            infinite: false,
            seen: Rc::default(),
        }
    });

    cx.simulate_resize(gpui::size(px(500.0), px(700.0)));
    settle(cx);
    cx.update(|window, cx| {
        window.activate_window();
        handle.open(window, cx);
    });
    settle(cx);
    assert!(is_open(&handle, cx));

    press(cx, "escape");
    assert!(!is_open(&handle, cx));
}
