use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::ChannelStrip;

struct WithoutAMeter {
    muted: bool,
    pan: f32,
    solo: bool,
    volume: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithoutAMeter {
        muted: false,
        pan: 0.0,
        solo: false,
        volume: 0.0,
    })
    .into()
}

impl Render for WithoutAMeter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let (on_muted, on_pan, on_solo) = (view.clone(), view.clone(), view.clone());
        let click = ChannelStrip::new("click", "Click")
            .length(120.0)
            .muted(self.muted)
            .pan(self.pan)
            .solo(self.solo)
            .volume(self.volume)
            .on_muted_change(move |muted, _, cx| {
                on_muted.update(cx, |page, cx| {
                    page.muted = muted;
                    cx.notify();
                })
            })
            .on_pan_change(move |pan, _, cx| {
                on_pan.update(cx, |page, cx| {
                    page.pan = pan;
                    cx.notify();
                })
            })
            .on_solo_change(move |solo, _, cx| {
                on_solo.update(cx, |page, cx| {
                    page.solo = solo;
                    cx.notify();
                })
            })
            .on_volume_change(move |volume, _, cx| {
                view.update(cx, |page, cx| {
                    page.volume = volume;
                    cx.notify();
                })
            });
        let talkback = ChannelStrip::new("talkback", "Talkback")
            .joined(true)
            .length(120.0)
            .disabled(true);

        div().flex().child(click).child(talkback)
    }
}
