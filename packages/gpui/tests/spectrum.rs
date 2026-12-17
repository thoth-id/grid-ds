use gpui::{Context, IntoElement, Render, TestAppContext, Window, div, prelude::*};
use grid_gpui::{Appearance, Density, Spectrum, SpectrumMode, Theme};
use std::cell::Cell;
use std::rc::Rc;

struct View {
    reads: Rc<Cell<usize>>,
    mode: SpectrumMode,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let reads = self.reads.clone();

        div().size_full().child(
            Spectrum::new("live")
                .mode(self.mode)
                .label("Master bus")
                .source(move || {
                    reads.set(reads.get() + 1);
                    (0..256).map(|bin| -20.0 - bin as f32 * 0.2).collect()
                }),
        )
    }
}

#[gpui::test]
fn a_source_is_read_for_each_frame_that_is_drawn(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let reads = Rc::new(Cell::new(0));
    let page_reads = reads.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View {
        reads: page_reads,
        mode: SpectrumMode::Bars,
    });

    cx.update(|window, cx| window.draw(cx).clear(cx));
    let first = reads.get();
    cx.update(|window, cx| window.draw(cx).clear(cx));

    assert!(first >= 1);
    assert!(reads.get() > first);
}

#[gpui::test]
fn a_spectrum_without_bins_draws_only_the_grid(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Dark, Density::Compact), cx).expect("fonts load");
    });

    let (_, cx) = cx.add_window_view(|_, _| EmptyView);

    cx.update(|window, cx| window.draw(cx).clear(cx));
}

struct EmptyView;

impl Render for EmptyView {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .child(Spectrum::new("empty").mode(SpectrumMode::Line))
    }
}
