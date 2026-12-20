use gpui::{AnyElement, Context, IntoElement, Render, TestAppContext, Window, div, prelude::*, px};
use grid_gpui::{
    Appearance, Density, Fader, Knob, Meter, Progress, Sparkline, Spectrum, Theme, Waveform,
};
use std::rc::Rc;

struct Page(Rc<dyn Fn() -> AnyElement>);

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(400.0)).child((self.0)())
    }
}

fn draws(cx: &mut TestAppContext, element: impl Fn(f32) -> AnyElement + Clone + 'static) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    for bad in [f32::NAN, f32::INFINITY, f32::NEG_INFINITY] {
        let element = element.clone();
        let (_, cx) = cx.add_window_view(move |_, _| Page(Rc::new(move || element(bad))));

        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}

#[gpui::test]
fn a_sparkline_with_a_value_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| {
        Sparkline::new("s")
            .data([1.0, f64::from(bad), 3.0, f64::from(bad)])
            .show_last(true)
            .into_any_element()
    });
}

#[gpui::test]
fn a_meter_with_a_value_or_range_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| {
        Meter::new("m").value([bad, 0.5]).into_any_element()
    });
    draws(cx, |bad| {
        Meter::new("m")
            .value(0.5)
            .min(bad)
            .max(bad)
            .into_any_element()
    });
}

#[gpui::test]
fn a_fader_with_a_value_or_range_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| Fader::new("f").value(bad).into_any_element());
    draws(cx, |bad| {
        Fader::new("f")
            .min(bad)
            .max(bad)
            .value(0.5)
            .into_any_element()
    });
}

#[gpui::test]
fn a_knob_with_a_value_or_range_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| Knob::new("k").value(bad).into_any_element());
    draws(cx, |bad| {
        Knob::new("k")
            .min(bad)
            .max(bad)
            .value(0.5)
            .into_any_element()
    });
}

#[gpui::test]
fn a_spectrum_with_a_bin_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| {
        Spectrum::new("s").bins([0.2, bad, 0.6]).into_any_element()
    });
    draws(cx, |bad| {
        Spectrum::new("s")
            .bins([0.2, 0.4])
            .min(bad)
            .max(bad)
            .into_any_element()
    });
}

#[gpui::test]
fn a_waveform_with_a_peak_or_value_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| {
        Waveform::new("w", 10.0)
            .peaks([0.2, bad, 0.6])
            .into_any_element()
    });
    draws(cx, |bad| {
        Waveform::new("w", 10.0)
            .peaks([0.2, 0.5])
            .value(bad)
            .into_any_element()
    });
    draws(cx, |bad| {
        Waveform::new("w", bad)
            .peaks([0.2, 0.5])
            .value(1.0)
            .into_any_element()
    });
}

#[gpui::test]
fn a_progress_with_a_value_that_is_not_finite_draws(cx: &mut TestAppContext) {
    draws(cx, |bad| Progress::new("p").value(bad).into_any_element());
}
