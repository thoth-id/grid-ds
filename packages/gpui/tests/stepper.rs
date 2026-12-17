use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Stepper, StepperStep, Theme};

struct View {
    clicks: Vec<usize>,
    handler: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().w(px(800.0)).child(
            Stepper::new("checkout")
                .label("Checkout")
                .current(2)
                .steps([
                    StepperStep::new("Account"),
                    StepperStep::new("Plan"),
                    StepperStep::new("Payment"),
                    StepperStep::new("Review"),
                ])
                .when(self.handler, |stepper| {
                    stepper.on_step_click(move |index, _, cx| {
                        view.update(cx, |view, cx| {
                            view.clicks.push(index);
                            cx.notify();
                        })
                    })
                }),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    handler: bool,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| View {
        clicks: Vec::new(),
        handler,
    })
}

fn click(cx: &mut VisualTestContext, x: f32) {
    cx.simulate_click(point(px(x), px(30.0)), Modifiers::default());
}

fn clicks(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<usize> {
    view.read_with(cx, |view, _| view.clicks.clone())
}

#[gpui::test]
fn only_completed_steps_are_clickable(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    click(cx, 500.0);
    click(cx, 700.0);
    assert_eq!(clicks(&view, cx), Vec::<usize>::new());

    click(cx, 100.0);
    click(cx, 300.0);
    assert_eq!(clicks(&view, cx), vec![0, 1]);
}

#[gpui::test]
fn completed_steps_are_tab_stops_and_enter_picks_them(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, true);

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });

    assert_eq!(clicks(&view, cx), vec![1]);
}

#[gpui::test]
fn without_a_handler_no_step_is_a_tab_stop(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, false);

    click(cx, 100.0);
    cx.update(|window, cx| {
        window.focus_next(cx);
        assert!(window.focused(cx).is_none());
    });

    assert_eq!(clicks(&view, cx), Vec::<usize>::new());
}
