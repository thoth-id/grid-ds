use gpui::{
    AppContext, Context, Entity, IntoElement, Modifiers, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{Appearance, Density, Theme, Toast};
use std::cell::Cell;
use std::rc::Rc;
use std::time::Duration;

struct Empty;

impl Render for Empty {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full()
    }
}

/// What the `on_close` handlers wrote to the entity, in the order they ran.
#[derive(Default)]
struct Log {
    closed: Vec<&'static str>,
}

fn start(cx: &mut TestAppContext) -> &mut VisualTestContext {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let window = cx.add_window(|window, cx| {
        let view = cx.new(|_| Empty);

        Root::new(view, window, cx)
    });

    VisualTestContext::from_window(window.into(), cx).into_mut()
}

fn counted(closed: &Rc<Cell<usize>>) -> impl Fn(&mut gpui::App) + 'static {
    let closed = closed.clone();

    move |_| closed.set(closed.get() + 1)
}

fn logged(view: &Entity<Log>, title: &'static str) -> Toast {
    let view = view.clone();

    Toast::new(title)
        .persistent()
        .on_close(move |cx| view.update(cx, |log, _| log.closed.push(title)))
}

fn log(cx: &mut VisualTestContext) -> Entity<Log> {
    cx.update(|_, cx| cx.new(|_| Log::default()))
}

fn closed_titles(cx: &mut VisualTestContext, view: &Entity<Log>) -> Vec<&'static str> {
    cx.update(|_, cx| view.read(cx).closed.clone())
}

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.run_until_parked();
}

#[gpui::test]
fn a_toast_closes_by_itself_after_five_seconds_and_calls_on_close_once(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| Toast::show(cx, Toast::new("Saved").on_close(counted(&closed))));
    settle(cx);
    cx.executor().advance_clock(Duration::from_millis(4900));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.executor().advance_clock(Duration::from_millis(200));
    settle(cx);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_persistent_toast_stays_until_it_is_closed(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    let id = cx.update(|_, cx| {
        Toast::show(
            cx,
            Toast::new("Saved").persistent().on_close(counted(&closed)),
        )
    });
    cx.executor().advance_clock(Duration::from_secs(60));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.update(|_, cx| {
        Toast::close(cx, id);
        Toast::close(cx, id);
    });
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_fourth_toast_pushes_the_oldest_out(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| {
        for title in ["One", "Two", "Three"] {
            Toast::show(
                cx,
                Toast::new(title).persistent().on_close(counted(&closed)),
            );
        }
    });
    assert_eq!(closed.get(), 0);

    cx.update(|_, cx| Toast::show(cx, Toast::new("Four").persistent()));
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_toast_can_be_made_from_a_string(cx: &mut TestAppContext) {
    let cx = start(cx);

    let first = cx.update(|_, cx| Toast::show(cx, "One"));
    let second = cx.update(|_, cx| Toast::show(cx, "Two"));

    assert_ne!(first, second);
}

#[gpui::test]
fn the_dismiss_button_calls_on_close_once(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    let id = cx.update(|_, cx| Toast::show(cx, Toast::new("Saved").on_close(counted(&closed))));
    settle(cx);
    cx.executor().advance_clock(Duration::from_secs(1));
    settle(cx);
    // The dismiss button of the only toast, in the bottom right of the test window.
    cx.simulate_click(point(px(1876.0), px(1036.0)), Modifiers::default());
    settle(cx);
    assert_eq!(closed.get(), 1);

    cx.update(|_, cx| Toast::close(cx, id));
    cx.executor().advance_clock(Duration::from_secs(10));
    settle(cx);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn a_closed_or_pushed_out_toast_does_not_call_on_close_again_on_timeout(cx: &mut TestAppContext) {
    let cx = start(cx);
    let pushed = Rc::new(Cell::new(0));
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| {
        Toast::show(cx, Toast::new("One").on_close(counted(&pushed)));
        let id = Toast::show(cx, Toast::new("Two").on_close(counted(&closed)));
        Toast::close(cx, id);
        for title in ["Three", "Four", "Five"] {
            Toast::show(cx, title);
        }
    });
    settle(cx);
    cx.executor().advance_clock(Duration::from_secs(10));
    settle(cx);

    assert_eq!(pushed.get(), 1);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn pushing_a_toast_out_while_updating_the_entity_of_its_on_close(cx: &mut TestAppContext) {
    let cx = start(cx);
    let view = log(cx);

    cx.update(|_, cx| Toast::show(cx, logged(&view, "One")));
    cx.update(|_, cx| {
        view.update(cx, |_, cx| {
            for title in ["Two", "Three", "Four"] {
                Toast::show(cx, Toast::new(title).persistent());
            }
        })
    });
    settle(cx);

    assert_eq!(closed_titles(cx, &view), ["One"]);
}

#[gpui::test]
fn closing_a_toast_while_updating_the_entity_of_its_on_close(cx: &mut TestAppContext) {
    let cx = start(cx);
    let view = log(cx);

    let id = cx.update(|_, cx| Toast::show(cx, logged(&view, "One")));
    cx.update(|_, cx| {
        view.update(cx, |_, cx| {
            Toast::close(cx, id);
            Toast::close(cx, id);
        })
    });
    settle(cx);

    assert_eq!(closed_titles(cx, &view), ["One"]);
}

#[gpui::test]
fn toasts_closed_in_one_update_call_on_close_in_the_order_they_closed(cx: &mut TestAppContext) {
    let cx = start(cx);
    let view = log(cx);

    let [first, second, third] = cx.update(|_, cx| {
        ["One", "Two", "Three"].map(|title| Toast::show(cx, logged(&view, title)))
    });
    cx.update(|_, cx| {
        view.update(cx, |_, cx| {
            Toast::close(cx, second);
            Toast::close(cx, third);
            Toast::close(cx, first);
        })
    });
    settle(cx);

    assert_eq!(closed_titles(cx, &view), ["Two", "Three", "One"]);
}

#[gpui::test]
fn toasts_closed_and_pushed_out_in_one_update_call_on_close_in_order(cx: &mut TestAppContext) {
    let cx = start(cx);
    let view = log(cx);

    let [_, _, third] = cx.update(|_, cx| {
        ["One", "Two", "Three"].map(|title| Toast::show(cx, logged(&view, title)))
    });
    cx.update(|_, cx| {
        view.update(cx, |_, cx| {
            Toast::close(cx, third);
            for title in ["Four", "Five", "Six"] {
                Toast::show(cx, Toast::new(title).persistent());
            }
        })
    });
    settle(cx);

    assert_eq!(closed_titles(cx, &view), ["Three", "One", "Two"]);
}

#[gpui::test]
fn on_close_can_show_another_toast(cx: &mut TestAppContext) {
    let cx = start(cx);
    let shown = Rc::new(Cell::new(None));
    let closed = Rc::new(Cell::new(0));
    let (next, counter) = (shown.clone(), closed.clone());

    let id = cx.update(|_, cx| {
        Toast::show(
            cx,
            Toast::new("Deleted").persistent().on_close(move |cx| {
                let toast = Toast::new("Undone").persistent().on_close(counted(&counter));
                next.set(Some(Toast::show(cx, toast)));
            }),
        )
    });
    cx.update(|_, cx| Toast::close(cx, id));
    settle(cx);
    let next = shown.get().expect("on_close showed a toast");
    assert_eq!(closed.get(), 0);

    cx.update(|_, cx| Toast::close(cx, next));
    settle(cx);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn on_close_can_show_a_toast_when_pushed_out_of_a_full_stack(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));
    let view = log(cx);

    cx.update(|_, cx| {
        for title in ["One", "Two", "Three"] {
            let counter = closed.clone();
            Toast::show(
                cx,
                Toast::new(title).persistent().on_close(move |cx| {
                    counter.set(counter.get() + 1);
                    Toast::show(cx, Toast::new("Again").persistent());
                }),
            );
        }
    });
    cx.update(|_, cx| {
        view.update(cx, |_, cx| {
            Toast::show(cx, Toast::new("Four").persistent());
        })
    });
    settle(cx);

    assert_eq!(closed.get(), 3);
}

#[gpui::test]
fn the_time_stops_while_the_pointer_is_over_a_toast(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| Toast::show(cx, Toast::new("Saved").on_close(counted(&closed))));
    settle(cx);
    cx.executor().advance_clock(Duration::from_millis(3000));

    let size = cx.update(|window, _| window.viewport_size());
    let over = point(size.width - px(200.0), size.height - px(40.0));

    cx.simulate_mouse_move(over, None, Modifiers::default());
    settle(cx);
    settle(cx);
    cx.executor().advance_clock(Duration::from_secs(60));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.simulate_mouse_move(point(px(5.0), px(5.0)), None, Modifiers::default());
    settle(cx);
    settle(cx);
    cx.executor().advance_clock(Duration::from_millis(1900));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.executor().advance_clock(Duration::from_millis(200));
    settle(cx);
    assert_eq!(closed.get(), 1);
}

#[gpui::test]
fn the_time_stops_while_the_focus_is_in_a_toast(cx: &mut TestAppContext) {
    let cx = start(cx);
    let closed = Rc::new(Cell::new(0));

    cx.update(|_, cx| Toast::show(cx, Toast::new("Saved").on_close(counted(&closed))));
    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    settle(cx);
    cx.executor().advance_clock(Duration::from_secs(60));
    settle(cx);
    assert_eq!(closed.get(), 0);

    cx.update(|window, cx| window.blur(cx));
    settle(cx);
    settle(cx);
    cx.executor().advance_clock(Duration::from_secs(6));
    settle(cx);
    assert_eq!(closed.get(), 1);
}
