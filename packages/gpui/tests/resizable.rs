use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Resizable, ResizableDirection, ResizablePanel, Theme};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    direction: ResizableDirection,
    layouts: Rc<RefCell<Vec<Vec<f32>>>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let layouts = self.layouts.clone();

        div().w(px(400.0)).h(px(200.0)).child(
            Resizable::new("split")
                .direction(self.direction)
                .on_layout(move |sizes, _, _| layouts.borrow_mut().push(sizes.to_vec()))
                .panel(
                    ResizablePanel::new()
                        .default_size(50.0)
                        .min_size(20.0)
                        .max_size(80.0)
                        .label("files")
                        .child("one"),
                )
                .panel(ResizablePanel::new().child("two"))
                .panel(ResizablePanel::new().min_size(20.0).child("three")),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    direction: ResizableDirection,
) -> (Rc<RefCell<Vec<Vec<f32>>>>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let layouts = Rc::new(RefCell::new(Vec::new()));
    let shared = layouts.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View {
        direction,
        layouts: shared,
    });

    settle(cx);

    (layouts, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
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

fn drag(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
    let (from, to) = (point(px(from.0), px(from.1)), point(px(to.0), px(to.1)));

    cx.simulate_event(MouseMoveEvent {
        position: from,
        pressed_button: None,
        modifiers: Modifiers::default(),
    });
    cx.simulate_event(MouseDownEvent {
        position: from,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });
    settle(cx);
    cx.simulate_event(MouseUpEvent {
        position: to,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);
}

fn last(layouts: &Rc<RefCell<Vec<Vec<f32>>>>) -> Vec<f32> {
    layouts.borrow().last().cloned().unwrap_or_default()
}

fn close(sizes: Vec<f32>, expected: [f32; 3]) -> bool {
    sizes.len() == 3 && sizes.iter().zip(expected).all(|(a, b)| (a - b).abs() < 0.1)
}

#[gpui::test]
fn the_arrow_keys_move_a_line_by_the_step_inside_the_limits(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Horizontal);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert!(
        close(last(&layouts), [55.0, 20.0, 25.0]),
        "{:?}",
        last(&layouts)
    );
    press(cx, "left");
    press(cx, "left");
    assert!(
        close(last(&layouts), [45.0, 30.0, 25.0]),
        "{:?}",
        last(&layouts)
    );
}

#[gpui::test]
fn home_and_end_take_the_panel_to_its_limits(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Horizontal);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "end");
    assert!(
        close(last(&layouts), [65.0, 10.0, 25.0]),
        "the second panel keeps its 10%: {:?}",
        last(&layouts)
    );
    press(cx, "home");
    assert_eq!(last(&layouts)[0], 20.0);
}

#[gpui::test]
fn vertical_uses_up_and_down(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Vertical);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert!(layouts.borrow().is_empty(), "left and right do nothing");
    press(cx, "down");
    assert_eq!(last(&layouts)[0], 55.0);
}

#[gpui::test]
fn dragging_a_line_moves_it_with_the_pointer(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Horizontal);

    // The line after the first panel: 50% of the 397px that the panels share, plus the border.
    drag(cx, (199.0, 100.0), (219.0, 100.0));

    let sizes = last(&layouts);

    assert!(
        sizes[0] > 54.0 && sizes[0] < 56.0,
        "20px of 397 is about 5%: {sizes:?}"
    );
    assert!((sizes.iter().sum::<f32>() - 100.0).abs() < 0.1);
}

#[gpui::test]
fn the_hit_area_is_wider_than_the_line(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Horizontal);

    drag(cx, (203.0, 100.0), (223.0, 100.0));

    assert!(!layouts.borrow().is_empty());
}

#[gpui::test]
fn a_drag_stops_at_the_limit_of_the_panel(cx: &mut TestAppContext) {
    let (layouts, cx) = open(cx, ResizableDirection::Horizontal);

    drag(cx, (199.0, 100.0), (399.0, 100.0));

    assert_eq!(last(&layouts)[0], 65.0, "the second panel keeps its 10%");
}
