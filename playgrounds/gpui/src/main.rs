//! A page per component, to compare with the previews of the React package.
//!
//! cargo run
//! cargo run -- --page button --dark --density compact
//! cargo run -- --shot button.png --page button --dark --density compact
//!
//! The window shows one component, chosen in the sidebar or the search. `--page` picks the first
//! one and `--section` scrolls it to the section with that title.
//!
//! With --shot, the picture is the page of `--page` alone, or one of its specimen tabs with
//! `--tab`. `--gallery` takes the whole window instead, where `--tab` also scrolls to the section.
//! `--do` runs steps before the picture, such as --do "click 40,20; keys tab enter; hover 100,60;
//! wait 300".

mod catalog;
mod code_block;
mod density;
mod docs;
mod markdown;
mod page;
mod pages;
mod playground;
#[rustfmt::skip]
mod react_api;
mod reference;
mod shell;
mod shot;

use gpui::{
    AnyView, App, AppContext, Bounds, Entity, Result, Window, WindowBounds, WindowOptions,
    prelude::*, px, size,
};
use gpui_base::Root;
use grid_gpui::{Appearance, Density, Theme};
use pages::{PAGES, Page};
use shell::Gallery;

const OVERVIEW: &str = "Overview";

fn page(name: &str) -> &'static Page {
    PAGES
        .iter()
        .find(|page| page.name == name)
        .unwrap_or_else(|| panic!("no page named {name}"))
}

fn root(view: impl Into<AnyView>, window: &mut Window, cx: &mut App) -> Entity<Root> {
    let view = view.into();

    cx.new(|cx| Root::new(view, window, cx))
}

fn main() -> Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let value_of = |flag: &str| {
        let index = args.iter().position(|arg| arg == flag)?;

        args.get(index + 1).map(String::as_str)
    };
    let appearance = if args.iter().any(|arg| arg == "--dark") {
        Appearance::Dark
    } else {
        Appearance::Light
    };
    let density = match value_of("--density") {
        Some("compact") => Density::Compact,
        Some("comfortable") => Density::Comfortable,
        _ => Density::Default,
    };
    let name = value_of("--page").map(str::to_string);
    let tab = value_of("--tab").map(str::to_string);
    let section = value_of("--section").map(str::to_string);

    if let Some(path) = value_of("--shot") {
        let framed = args.iter().any(|arg| arg == "--gallery");
        pages::hold_still();

        return shot::take(
            path,
            shot::Target {
                density,
                framed,
                name: name.as_deref(),
                section: section.as_deref(),
                tab: tab.as_deref(),
            },
            appearance,
            value_of("--do").unwrap_or_default(),
        );
    }

    gpui_platform::application().run(move |cx| {
        // The density picked is for the examples: the window around them keeps the default.
        grid_gpui::init(Theme::new(appearance, Density::Default), cx)
            .expect("the Grid fonts load");
        pages::bind_shortcuts(cx);

        let bounds = Bounds::centered(None, size(px(1320.0), px(820.0)), cx);
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(bounds)),
            ..Default::default()
        };
        cx.open_window(options, move |window, cx| {
            let gallery = cx.new(|cx| {
                let section = section.as_deref().or(tab.as_deref());

                Gallery::new(name.as_deref(), section, density, window, cx)
            });

            root(gallery, window, cx)
        })
        .detach_and_log_err(cx);
        cx.activate(true);
    });

    Ok(())
}
