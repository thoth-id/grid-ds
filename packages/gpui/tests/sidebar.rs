use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, IconName, IconSource, Sidebar, SidebarFooter, SidebarHeader, SidebarItem,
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

struct Long {
    active: usize,
    clicked: Option<usize>,
}

impl Render for Long {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let items = (0..40).map(|index| {
            SidebarItem::new(("item", index), format!("Item {index}"))
                .active(self.active == index)
                .on_click(cx.listener(move |view, _, _, cx| {
                    view.clicked = Some(index);
                    cx.notify();
                }))
        });

        div()
            .h(px(300.0))
            .child(Sidebar::new("long").section(SidebarSection::new().items(items)))
    }
}

fn clicked_at(view: &gpui::Entity<Long>, y: f32, cx: &mut VisualTestContext) -> usize {
    cx.simulate_click(point(px(100.0), px(y)), Modifiers::default());

    view.read_with(cx, |view, _| view.clicked)
        .expect("a click lands on an item")
}

#[gpui::test]
fn items_keep_their_height_in_a_list_longer_than_the_column(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| Long {
        active: 0,
        clicked: None,
    });

    settle(cx);

    // The list starts 8px down and every item is 36px tall: the middle of the fifth item.
    assert_eq!(clicked_at(&view, 8.0 + 36.0 * 4.5, cx), 4);
}

#[gpui::test]
fn the_list_scrolls_to_show_the_active_item(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| Long {
        active: 35,
        clicked: None,
    });

    settle(cx);
    settle(cx);
    assert!(clicked_at(&view, 280.0, cx) >= 30);

    view.update(cx, |view, cx| {
        view.active = 2;
        cx.notify();
    });
    settle(cx);
    settle(cx);
    assert!(clicked_at(&view, 20.0, cx) <= 3);
}

struct Rail {
    changes: Vec<bool>,
}

impl Render for Rail {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().h(px(300.0)).child(
            Sidebar::new("sidebar")
                .show_collapse_toggle(true)
                .section(SidebarSection::new().item(
                    SidebarItem::new("home", "Home").icon(IconSource::node(|_| {
                        div().debug_selector(|| "icon".into()).size(px(10.0))
                    })),
                ))
                .on_collapsed_change(move |collapsed, _, cx| {
                    view.update(cx, |view, _| view.changes.push(*collapsed));
                }),
        )
    }
}

#[gpui::test]
fn the_toggle_collapses_the_rail_and_keeps_the_focus(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(|_, _| Rail {
        changes: Vec::new(),
    });

    settle(cx);
    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);

    let open = cx.debug_bounds("icon").expect("the icon is drawn");

    press(cx, "enter");
    settle(cx);
    assert_eq!(cx.debug_bounds("icon"), Some(open));
    press(cx, "enter");

    view.read_with(cx, |view, _| assert_eq!(view.changes, [true, false]));
}
