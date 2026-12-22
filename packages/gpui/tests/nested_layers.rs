use gpui::{
    Context, Entity, IntoElement, Modifiers, Render, SharedString, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use gpui_base::Root;
use grid_gpui::{
    Appearance, BottomSheet, Button, Density, Dialog, DialogContent, DialogSide, InputOption,
    InputSelect, OpenHandle, Popover, Theme,
};

struct View {
    handle: OpenHandle,
    select: OpenHandle,
    value: Option<SharedString>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let options = [
            InputOption::new("free", "Free"),
            InputOption::new("pro", "Pro"),
            InputOption::new("team", "Team"),
        ];

        div().size_full().child(
            Popover::new("share").trigger(Button::new("trigger", "Share"))
                .handle(&self.handle)
                .child(
                    InputSelect::new("plan", options)
                        .handle(&self.select)
                        .value(self.value.clone())
                        .on_value_change(move |value, _, cx| {
                            let value = value.clone();

                            view.update(cx, |view, cx| {
                                view.value = Some(value);
                                cx.notify();
                            });
                        }),
                ),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let select = cx.update(OpenHandle::new);

    cx.add_window_view(|_, _| View {
        handle,
        select,
        value: None,
    })
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_click(point(px(x), px(y)), Modifiers::default());
    settle(cx);
}

fn popover_is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.handle.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn select_is_open(view: &Entity<View>, cx: &mut VisualTestContext) -> bool {
    let handle = view.read_with(cx, |view, _| view.select.clone());

    cx.update(|_, cx| handle.is_open(cx))
}

fn value(view: &Entity<View>, cx: &mut VisualTestContext) -> Option<String> {
    view.read_with(cx, |view, _| view.value.as_ref().map(ToString::to_string))
}

#[gpui::test]
fn an_option_of_a_select_outside_the_popover_is_picked_and_the_popover_stays(
    cx: &mut TestAppContext,
) {
    let (view, cx) = open(cx);

    click(cx, 20.0, 18.0);
    click(cx, 60.0, 74.0);
    click(cx, 60.0, 150.0);

    assert_eq!(value(&view, cx).as_deref(), Some("pro"));
    assert!(popover_is_open(&view, cx));
}

#[gpui::test]
fn escape_closes_only_the_select_inside_the_popover(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click(cx, 20.0, 18.0);
    click(cx, 60.0, 74.0);
    assert!(select_is_open(&view, cx));

    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(!select_is_open(&view, cx));
    assert!(popover_is_open(&view, cx));

    cx.simulate_keystrokes("escape");
    settle(cx);

    assert!(!popover_is_open(&view, cx));
}

#[gpui::test]
fn a_press_outside_both_closes_both(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click(cx, 20.0, 18.0);
    click(cx, 60.0, 74.0);
    click(cx, 700.0, 500.0);

    assert!(!select_is_open(&view, cx));
    assert!(!popover_is_open(&view, cx));
}

#[derive(Clone, Copy)]
enum Modal {
    Dialog,
    Sheet,
    BottomSheet,
}

struct Host {
    modal: Modal,
    handle: OpenHandle,
    value: Option<SharedString>,
}

impl Render for Host {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let select = div().debug_selector(|| "select".into()).child(
            InputSelect::new(
                "plan",
                [
                    InputOption::new("free", "Free"),
                    InputOption::new("pro", "Pro"),
                    InputOption::new("team", "Team"),
                ],
            )
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                let value = value.clone();

                view.update(cx, |host, cx| {
                    host.value = Some(value);
                    cx.notify();
                });
            }),
        );
        let layer = match self.modal {
            Modal::Dialog => Dialog::new("modal")
                .handle(&self.handle)
                .label("Plan")
                .child(DialogContent::new().child(select))
                .into_any_element(),
            Modal::Sheet => Dialog::new("modal")
                .side(DialogSide::Right)
                .handle(&self.handle)
                .label("Plan")
                .child(DialogContent::new().child(select))
                .into_any_element(),
            Modal::BottomSheet => BottomSheet::new("modal", "Plan")
                .handle(&self.handle)
                .child(select)
                .into_any_element(),
        };

        div().size_full().child(layer)
    }
}

fn open_modal(cx: &mut TestAppContext, modal: Modal) -> (Entity<Host>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let handle = cx.update(OpenHandle::new);
    let mut host = None;
    let window = cx.add_window(|window, cx| {
        let view = cx.new(|_| Host {
            modal,
            handle: handle.clone(),
            value: None,
        });

        host = Some(view.clone());

        Root::new(view, window, cx)
    });
    let cx = VisualTestContext::from_window(window.into(), cx).into_mut();

    cx.update(|window, cx| handle.open(window, cx));
    settle(cx);

    (host.expect("the window built its view"), cx)
}

fn pick_the_second_option(modal: Modal, cx: &mut TestAppContext) {
    let (host, cx) = open_modal(cx, modal);
    let field = cx.debug_bounds("select").expect("the select is drawn");

    click(cx, field.center().x.into(), field.center().y.into());
    click(
        cx,
        field.center().x.into(),
        f32::from(field.bottom()) + 4.0 + 54.0,
    );

    let (value, handle) = host.read_with(cx, |host, _| (host.value.clone(), host.handle.clone()));

    assert_eq!(value.as_deref(), Some("pro"));
    assert!(cx.update(|_, cx| handle.is_open(cx)));
}

#[gpui::test]
fn an_option_outside_a_dialog_is_picked_and_the_dialog_stays(cx: &mut TestAppContext) {
    pick_the_second_option(Modal::Dialog, cx);
}

#[gpui::test]
fn an_option_outside_a_sheet_is_picked_and_the_sheet_stays(cx: &mut TestAppContext) {
    pick_the_second_option(Modal::Sheet, cx);
}

#[gpui::test]
fn an_option_outside_a_bottom_sheet_is_picked_and_the_sheet_stays(cx: &mut TestAppContext) {
    pick_the_second_option(Modal::BottomSheet, cx);
}
