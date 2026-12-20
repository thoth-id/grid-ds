use gpui::{HeadlessAppContext, Render, TextRun, Window, div, prelude::*, px, size};
use grid_gpui::{Appearance, Density, Icon, IconName, Theme};

struct Blank;

impl Render for Blank {
    fn render(&mut self, _: &mut Window, _: &mut gpui::Context<Self>) -> impl IntoElement {
        div()
    }
}

/// Every icon name must be one glyph. A name missing from the font file is drawn as letters, which
/// are wider.
fn main() {
    let mut cx = HeadlessAppContext::new(gpui_platform::current_platform(true).text_system());
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let window = cx
        .open_window(size(px(100.0), px(100.0)), |_, cx| cx.new(|_| Blank))
        .expect("window opens");

    cx.update_window(window.into(), |_, window, _| {
        for name in IconName::ALL {
            let text = name.ligature();
            let run = TextRun {
                len: text.len(),
                font: gpui::font(Icon::FONT),
                color: gpui::black(),
                background_color: None,
                underline: None,
                strikethrough: None,
            };
            let line = window
                .text_system()
                .shape_line(text.into(), px(20.0), &[run], None);

            assert_eq!(line.width, px(20.0), "{text} is not in the icon font");
        }
    })
    .expect("window is open");
}
