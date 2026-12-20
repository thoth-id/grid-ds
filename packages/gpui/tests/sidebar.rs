use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, IconName, Sidebar, SidebarFooter, SidebarHeader, SidebarItem,
    SidebarSection, Theme,
};

struct View {
    active: SharedString,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let item = |id: &'static str, label: &'static str, cx: &mut Context<Self>| {
            SidebarItem::new(id, label)
                .icon(IconName::Home)
                .active(self.active == id)
                .on_click(cx.listener(move |view, _, _, cx| {
                    view.active = id.into();
                    cx.notify();
                }))
        };

        div().h(px(300.0)).child(
            Sidebar::new("sidebar")
                .section(SidebarSection::new().items([
                    item("dashboard", "Dashboard", cx),
                    item("inbox", "Inbox", cx).badge("4").shortcut("G I"),
                ]))
                .section(
                    SidebarSection::new()
                        .label("Workspace")
                        .item(item("settings", "Settings", cx)),
                )
                .child(SidebarFooter::new().child("ana@acme.com"))
                .child(SidebarHeader::new().child("Acme")),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| View {
        active: "dashboard".into(),
    })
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

fn settle(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn active(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.active.to_string())
}

#[gpui::test]
fn a_click_runs_the_item_and_the_app_owns_the_active_one(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    settle(cx);
    cx.simulate_click(point(px(100.0), px(110.0)), Modifiers::default());
    assert_eq!(active(&view, cx), "inbox");

    cx.simulate_click(point(px(100.0), px(200.0)), Modifiers::default());
    assert_eq!(
        active(&view, cx),
        "settings",
        "the item under the section title"
    );
}

#[gpui::test]
fn every_item_is_a_tab_stop_and_enter_or_space_runs_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    assert_eq!(active(&view, cx), "inbox");

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    assert_eq!(active(&view, cx), "settings");
}
