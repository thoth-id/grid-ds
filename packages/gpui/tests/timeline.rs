use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Pixels, Render, TestAppContext,
    VisualTestContext, Window, canvas, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, Timeline, TimelineItem, TimelineStatus};
use std::cell::Cell;
use std::rc::Rc;

struct View {
    height: Rc<Cell<Pixels>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let height = self.height.clone();

        div().child(
            div()
                .relative()
                .w(px(400.0))
                .child(
                    Timeline::new("order")
                        .label("Order history")
                        .max_items(2)
                        .items([
                            TimelineItem::new("Shipped")
                                .time("14 Nov")
                                .status(TimelineStatus::Current),
                            TimelineItem::new("Paid")
                                .description("Pix received")
                                .time("13 Nov"),
                            TimelineItem::new("Created").time("13 Nov"),
                            TimelineItem::new("Cart").time("13 Nov"),
                        ]),
                )
                .child(
                    canvas(
                        |_, _, _| (),
                        move |bounds, _, _, _| height.set(bounds.size.height),
                    )
                    .absolute()
                    .size_full(),
                ),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (Rc<Cell<Pixels>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let height = Rc::new(Cell::new(px(0.0)));
    let shared = height.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View { height: shared });

    (height, cx)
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
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn show_more_adds_the_hidden_items_and_show_less_takes_them_back(cx: &mut TestAppContext) {
    let (height, cx) = open(cx);
    let cut = height.get();

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    let all = height.get();

    assert!(
        all > cut + px(60.0),
        "two more items show: {cut:?} then {all:?}"
    );

    press(cx, "enter");
    assert_eq!(height.get(), cut);
}

#[gpui::test]
fn a_click_on_the_button_toggles_it_too(cx: &mut TestAppContext) {
    let (height, cx) = open(cx);
    let cut = height.get();

    cx.simulate_click(point(px(60.0), cut - px(14.0)), gpui::Modifiers::default());
    assert!(height.get() > cut);
}
