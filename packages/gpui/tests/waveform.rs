use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton, Render,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, Waveform, WaveformSelection};

struct View {
    disabled: bool,
    selectable: bool,
    selection: Option<WaveformSelection>,
    value: f32,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (time, range) = (cx.entity(), cx.entity());

        div().size_full().child(
            Waveform::new("track", 100.0)
                .peaks((0..200).map(|index| (index as f32 * 0.3).sin().abs()))
                .disabled(self.disabled)
                .selectable(self.selectable)
                .selection(self.selection)
                .value(self.value)
                .on_value_change(move |value, _, cx| {
                    time.update(cx, |view, cx| {
                        view.value = value;
                        cx.notify();
                    })
                })
                .on_selection_change(move |selection, _, cx| {
                    range.update(cx, |view, cx| {
                        view.selection = selection;
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext, selectable: bool) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View {
        disabled: false,
        selectable,
        selection: None,
        value: 10.0,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    (view, cx)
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
}

fn value(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> f32 {
    view.read_with(cx, |view, _| view.value)
}

fn selection(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Option<WaveformSelection> {
    view.read_with(cx, |view, _| view.selection)
}

fn drag(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
    let left = Some(MouseButton::Left);
    let modifiers = Modifiers::default();

    cx.simulate_mouse_down(point(px(from.0), px(from.1)), MouseButton::Left, modifiers);

    for step in 1..=4 {
        let at = |from: f32, to: f32| from + (to - from) * step as f32 / 4.0;

        cx.simulate_mouse_move(
            point(px(at(from.0, to.0)), px(at(from.1, to.1))),
            left,
            modifiers,
        );
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }

    cx.simulate_mouse_up(point(px(to.0), px(to.1)), MouseButton::Left, modifiers);
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn keys_seek_by_a_step_ten_steps_and_to_the_ends(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    assert_eq!(value(&view, cx), 11.0);

    press(cx, "pagedown");
    assert_eq!(value(&view, cx), 1.0);

    press(cx, "end");
    assert_eq!(value(&view, cx), 100.0);

    press(cx, "home");
    assert_eq!(value(&view, cx), 0.0);
}

#[gpui::test]
fn shift_with_the_arrows_extends_a_selection_from_the_start_and_escape_clears_it(
    cx: &mut TestAppContext,
) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "shift-right");
    press(cx, "shift-right");

    assert_eq!(
        selection(&view, cx),
        Some(WaveformSelection {
            start: 10.0,
            end: 12.0
        })
    );

    press(cx, "shift-left");
    press(cx, "shift-left");
    press(cx, "shift-left");

    assert_eq!(
        selection(&view, cx),
        Some(WaveformSelection {
            start: 9.0,
            end: 10.0
        })
    );

    press(cx, "escape");
    assert_eq!(selection(&view, cx), None);
}

#[gpui::test]
fn an_arrow_without_shift_clears_the_selection(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "shift-right");
    press(cx, "right");

    assert_eq!(selection(&view, cx), None);
}

#[gpui::test]
fn dragging_in_the_plot_selects_and_dragging_in_the_ruler_scrubs(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    drag(cx, (480.0, 80.0), (960.0, 80.0));

    let selected = selection(&view, cx).expect("the drag selects a region");

    assert!(selected.start < selected.end);
    assert!((selected.end - selected.start - 25.0).abs() < 8.0);

    drag(cx, (480.0, 10.0), (1440.0, 10.0));

    assert!(value(&view, cx) > 60.0, "the ruler only moves the playhead");
    assert_eq!(selection(&view, cx), Some(selected));
}

#[gpui::test]
fn a_click_without_movement_seeks_and_clears_the_selection(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    drag(cx, (480.0, 80.0), (960.0, 80.0));
    assert!(selection(&view, cx).is_some());

    cx.simulate_click(point(px(1440.0), px(80.0)), Modifiers::default());

    assert_eq!(selection(&view, cx), None);
    assert!(value(&view, cx) > 60.0);
}

#[gpui::test]
fn disabling_during_a_drag_ends_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);
    let left = Some(MouseButton::Left);
    let modifiers = Modifiers::default();
    let redraw = |cx: &mut VisualTestContext| cx.update(|window, cx| window.draw(cx).clear(cx));

    cx.simulate_mouse_down(point(px(480.0), px(80.0)), MouseButton::Left, modifiers);

    for x in [520.0, 560.0, 600.0] {
        cx.simulate_mouse_move(point(px(x), px(80.0)), left, modifiers);
        redraw(cx);
    }

    let held = value(&view, cx);

    assert!(held > 10.0, "the drag works while enabled");

    for disabled in [true, false] {
        view.update(cx, |view, cx| {
            view.disabled = disabled;
            cx.notify();
        });
        redraw(cx);
    }

    for x in [700.0, 800.0, 900.0] {
        cx.simulate_mouse_move(point(px(x), px(80.0)), left, modifiers);
        redraw(cx);
    }

    assert_eq!(
        value(&view, cx),
        held,
        "the drag is not back when the waveform is enabled again"
    );
}
