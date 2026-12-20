use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px, size,
};
use grid_gpui::{
    AppShell, AppShellActions, AppShellAside, AppShellContent, AppShellTabBar, Appearance, Density,
    IconName, SidebarItem, SidebarSection, TabBar, TabBarItem, Theme,
};

struct View {
    active: SharedString,
    aside: bool,
    aside_clicks: usize,
    tab: SharedString,
    tabs: bool,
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
        let mut shell = AppShell::new("shell")
            .sections([SidebarSection::new().items([
                item("dashboard", "Dashboard", cx),
                item("orders", "Orders", cx),
            ])])
            .child(AppShellActions::new().child("Actions"))
            .child(AppShellContent::new().child(div().h(px(2000.0)).child("Page")));

        if self.aside {
            shell = shell.child(
                AppShellAside::new().child(
                    div()
                        .id("aside-content")
                        .h(px(100.0))
                        .on_click(cx.listener(|view, _, _, _| view.aside_clicks += 1))
                        .child("Aside"),
                ),
            );
        }

        if self.tabs {
            shell = shell.child(
                AppShellTabBar::new().child(
                    TabBar::new("tabs")
                        .items([
                            TabBarItem::new("home", "Home", IconName::Home),
                            TabBarItem::new("orders", "Orders", IconName::Inbox),
                        ])
                        .value(self.tab.clone())
                        .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                            view.tab = value.clone();
                            cx.notify();
                        })),
                ),
            );
        }

        shell
    }
}

fn open(
    cx: &mut TestAppContext,
    width: f32,
    tabs: bool,
    aside: bool,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(move |_, _| View {
        active: "dashboard".into(),
        aside,
        aside_clicks: 0,
        tab: "home".into(),
        tabs,
    });

    cx.simulate_resize(size(px(width), px(600.0)));
    settle(cx);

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
    settle(cx);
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

fn active(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.active.to_string())
}

#[gpui::test]
fn wide_shows_the_sidebar_beside_the_page(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 1000.0, false, false);

    click(cx, 100.0, 62.0);
    assert_eq!(
        active(&view, cx),
        "orders",
        "the second item of the sidebar"
    );
}

#[gpui::test]
fn a_phone_moves_the_sidebar_into_a_sheet_that_the_menu_button_opens(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 600.0, false, false);

    click(cx, 100.0, 62.0);
    assert_eq!(active(&view, cx), "dashboard", "no sidebar in the layout");

    click(cx, 26.0, 24.0);
    click(cx, 100.0, 111.0);
    assert_eq!(active(&view, cx), "orders", "the sheet holds the sidebar");

    click(cx, 100.0, 75.0);
    assert_eq!(active(&view, cx), "dashboard");

    press(cx, "escape");
    click(cx, 100.0, 111.0);
    assert_eq!(active(&view, cx), "dashboard", "Esc closed the sheet");
}

#[gpui::test]
fn a_tab_bar_replaces_the_sidebar_and_the_menu_button_on_a_phone(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 600.0, true, false);

    click(cx, 26.0, 24.0);
    click(cx, 100.0, 111.0);
    assert_eq!(
        active(&view, cx),
        "dashboard",
        "no menu button and no sheet"
    );

    click(cx, 450.0, 570.0);
    assert_eq!(view.read_with(cx, |view, _| view.tab.to_string()), "orders");
}

#[gpui::test]
fn a_wide_shell_hides_the_tab_bar(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, 1000.0, true, false);

    click(cx, 900.0, 570.0);
    assert_eq!(view.read_with(cx, |view, _| view.tab.to_string()), "home");
}

#[gpui::test]
fn the_aside_sits_beside_the_page_and_stacks_under_it_below_its_breakpoint(
    cx: &mut TestAppContext,
) {
    let (view, cx) = open(cx, 1300.0, false, true);

    click(cx, 1100.0, 80.0);
    assert_eq!(view.read_with(cx, |view, _| view.aside_clicks), 1);

    let (view, cx) = open(cx, 1000.0, false, true);

    click(cx, 900.0, 80.0);
    assert_eq!(
        view.read_with(cx, |view, _| view.aside_clicks),
        0,
        "it is under the page"
    );
}

#[gpui::test]
fn the_skip_link_is_the_first_tab_stop_and_moves_focus_to_the_page(cx: &mut TestAppContext) {
    let (_, cx) = open(cx, 1000.0, false, false);

    cx.update(|window, cx| window.focus_next(cx));
    let skip = cx.update(|window, cx| window.focused(cx).expect("Tab reaches the skip link"));

    press(cx, "enter");
    cx.update(|window, cx| {
        let main = window.focused(cx).expect("the page has focus");

        assert_ne!(main, skip);
    });
}
