use gpui::{
    Context, Entity, FocusHandle, IntoElement, Modifiers, Render, SharedString, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px, size,
};
use grid_gpui::{
    Align, Anchor, AnchorMode, AnchorSide, Appearance, Density, InputOption, InputSelect,
    OpenHandle, Theme,
};

struct View {
    handle: OpenHandle,
    other: FocusHandle,
    field: FocusHandle,
    align: Align,
    flip: bool,
    mode: AnchorMode,
    left: f32,
    side: AnchorSide,
    top: f32,
    controlled: Option<bool>,
    events: Vec<&'static str>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let opened = cx.entity().downgrade();
        let closed = opened.clone();
        let anchor = Anchor::new("anchor")
            .trigger(
                div()
                    .id("field")
                    .track_focus(&self.field)
                    .debug_selector(|| "trigger".into())
                    .w(px(100.0))
                    .h(px(30.0)),
            )
        .align(self.align)
        .flip(self.flip)
        .mode(self.mode)
        .side(self.side)
        .handle(&self.handle)
        .on_open(move |_, cx| {
            opened.update(cx, |view, _| view.events.push("open")).ok();
        })
        .on_close(move |_, cx| {
            closed.update(cx, |view, _| view.events.push("close")).ok();
        })
        .child(
            div()
                .debug_selector(|| "panel".into())
                .w(px(120.0))
                .h(px(100.0)),
        );
        let anchor = match self.controlled {
            Some(open) => anchor.open(open),
            None => anchor,
        };

        div()
            .size_full()
            .relative()
            .child(
                div()
                    .id("other")
                    .track_focus(&self.other)
                    .absolute()
                    .left(px(300.0))
                    .top(px(0.0))
                    .size(px(20.0)),
            )
            .child(
                div()
                    .absolute()
                    .left(px(self.left))
                    .top(px(self.top))
                    .child(anchor),
            )
    }
}

fn open(cx: &mut TestAppContext) -> (Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        // The panel is measured on its first frame, before it has finished entering.
        cx.set_reduce_motion(true);
    });
    let handle = cx.update(OpenHandle::new);
    let (view, cx) = cx.add_window_view(|_, cx| View {
        handle,
        other: cx.focus_handle(),
        field: cx.focus_handle(),
        align: Align::Start,
        flip: true,
        mode: AnchorMode::Click,
        left: 10.0,
        side: AnchorSide::Bottom,
        top: 10.0,
        controlled: None,
        events: Vec::new(),
    });

    cx.simulate_resize(size(px(400.0), px(300.0)));
    cx.update(|window, _| window.activate_window());
    settle(cx);

    (view, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn open_by_handle(view: &Entity<View>, cx: &mut VisualTestContext) {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);
}

fn place(view: &Entity<View>, left: f32, top: f32, cx: &mut VisualTestContext) {
    view.update(cx, |view, cx| {
        view.left = left;
        view.top = top;
        cx.notify();
    });
    settle(cx);
}

fn click_trigger(cx: &mut VisualTestContext) {
    let trigger = cx.debug_bounds("trigger").expect("the trigger is drawn");

    cx.simulate_click(trigger.center(), Modifiers::default());
    settle(cx);
}

#[gpui::test]
fn a_click_opens_it_and_a_second_click_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click_trigger(cx);
    assert!(is_open(&view, cx));
    assert!(cx.debug_bounds("panel").is_some());

    click_trigger(cx);
    assert!(!is_open(&view, cx));
    assert!(cx.debug_bounds("panel").is_none());
}

#[gpui::test]
fn the_handle_opens_and_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    open_by_handle(&view, cx);
    assert!(is_open(&view, cx));

    cx.update(|window, cx| handle.close(window, cx));
    settle(cx);
    assert!(!is_open(&view, cx));
    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["open", "close"]
    );
}

#[gpui::test]
fn a_controlled_anchor_only_asks(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    view.update(cx, |view, cx| {
        view.controlled = Some(false);
        cx.notify();
    });
    settle(cx);
    click_trigger(cx);

    assert!(!is_open(&view, cx));
    assert_eq!(view.read_with(cx, |view, _| view.events.clone()), ["open"]);
}

#[gpui::test]
fn escape_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click_trigger(cx);
    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn a_press_outside_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click_trigger(cx);
    cx.simulate_click(point(px(350.0), px(250.0)), Modifiers::default());
    settle(cx);

    assert!(!is_open(&view, cx));
}

#[gpui::test]
fn focus_leaving_it_closes_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let other = view.read_with(cx, |view, _| view.other.clone());

    click_trigger(cx);
    assert!(is_open(&view, cx));

    cx.update(|window, cx| other.focus(window, cx));
    settle(cx);

    assert!(!is_open(&view, cx));
    assert!(cx.update(|window, _| other.is_focused(window)));
}

#[gpui::test]
fn closing_with_escape_returns_focus_to_where_it_was(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let other = view.read_with(cx, |view, _| view.other.clone());

    cx.update(|window, cx| other.focus(window, cx));
    open_by_handle(&view, cx);
    assert!(!cx.update(|window, _| other.is_focused(window)));

    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(cx.update(|window, _| other.is_focused(window)));
}

#[gpui::test]
fn it_opens_below_when_there_is_room(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    open_by_handle(&view, cx);
    let trigger = cx.debug_bounds("trigger").unwrap();
    let panel = cx.debug_bounds("panel").unwrap();

    assert_eq!(panel.top(), trigger.bottom() + px(4.0));
    assert_eq!(panel.left(), trigger.left());
}

#[gpui::test]
fn it_opens_above_when_there_is_no_room_below(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    place(&view, 10.0, 250.0, cx);
    open_by_handle(&view, cx);
    let trigger = cx.debug_bounds("trigger").unwrap();
    let panel = cx.debug_bounds("panel").unwrap();

    assert_eq!(panel.bottom(), trigger.top() - px(4.0));
    assert!(panel.top() >= px(0.0));
}

#[gpui::test]
fn without_flip_it_stays_below_and_shifts_up_into_the_window(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    view.update(cx, |view, cx| {
        view.flip = false;
        cx.notify();
    });
    place(&view, 10.0, 250.0, cx);
    open_by_handle(&view, cx);
    let trigger = cx.debug_bounds("trigger").unwrap();
    let panel = cx.debug_bounds("panel").unwrap();

    assert!(panel.bottom() <= px(300.0));
    assert!(panel.top() < trigger.bottom());
}

#[gpui::test]
fn it_opens_to_the_left_when_there_is_no_room_on_the_right(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    view.update(cx, |view, cx| {
        view.side = AnchorSide::Right;
        cx.notify();
    });
    place(&view, 290.0, 100.0, cx);
    open_by_handle(&view, cx);
    let trigger = cx.debug_bounds("trigger").unwrap();
    let panel = cx.debug_bounds("panel").unwrap();

    assert_eq!(panel.right(), trigger.left() - px(4.0));
}

#[gpui::test]
fn it_shifts_along_the_other_axis_to_stay_inside_the_window(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    place(&view, 330.0, 10.0, cx);
    open_by_handle(&view, cx);
    let panel = cx.debug_bounds("panel").unwrap();

    assert!(panel.right() <= px(400.0));
    assert!(panel.left() >= px(0.0));

    view.update(cx, |view, cx| {
        view.align = Align::End;
        cx.notify();
    });
    place(&view, 0.0, 10.0, cx);
    let panel = cx.debug_bounds("panel").unwrap();

    assert!(panel.left() >= px(0.0));
}

struct Picker {
    handle: OpenHandle,
    value: Option<SharedString>,
}

impl Render for Picker {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let options = ["free", "pro", "team", "business", "enterprise"]
            .map(|value| InputOption::new(value, value));

        div().size_full().relative().child(
            div()
                .absolute()
                .left(px(10.0))
                .bottom(px(10.0))
                .w(px(200.0))
                .child(
                    div().debug_selector(|| "select".into()).child(
                        InputSelect::new("plan", options)
                            .handle(&self.handle)
                            .value(self.value.clone())
                            .on_value_change(move |value, _, cx| {
                                let value = value.clone();

                                view.update(cx, |view, cx| {
                                    view.value = Some(value);
                                    cx.notify();
                                });
                            }),
                    ),
                ),
        )
    }
}

#[gpui::test]
fn a_select_near_the_bottom_opens_its_list_above(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let (view, cx) = cx.add_window_view({
        let handle = handle.clone();

        move |_, _| Picker {
            handle,
            value: None,
        }
    });

    cx.simulate_resize(size(px(400.0), px(200.0)));
    cx.update(|window, _| window.activate_window());
    settle(cx);
    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    let field = cx.debug_bounds("select").expect("the select is drawn");

    cx.simulate_click(
        point(field.left() + px(20.0), field.top() - px(8.0)),
        Modifiers::default(),
    );
    settle(cx);

    assert!(view.read_with(cx, |view, _| view.value.is_some()));
}

#[gpui::test]
fn hover_mode_opens_on_focus_and_closes_on_blur_without_taking_focus(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let other = view.read_with(cx, |view, _| view.other.clone());
    let field = view.read_with(cx, |view, _| view.field.clone());

    view.update(cx, |view, cx| {
        view.mode = AnchorMode::Hover;
        cx.notify();
    });
    settle(cx);

    cx.update(|window, cx| field.focus(window, cx));
    settle(cx);

    assert!(is_open(&view, cx));
    assert!(cx.debug_bounds("panel").is_some());
    assert!(cx.update(|window, _| field.is_focused(window)));

    cx.update(|window, cx| other.focus(window, cx));
    cx.executor()
        .advance_clock(std::time::Duration::from_millis(200));
    settle(cx);

    assert!(!is_open(&view, cx));
}
