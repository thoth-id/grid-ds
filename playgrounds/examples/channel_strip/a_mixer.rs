use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ChannelStrip, MeterValue};

struct Channel {
    label: &'static str,
    level: MeterValue,
    muted: bool,
    pan: f32,
    solo: bool,
    volume: f32,
}

struct AMixer {
    channels: [Channel; 4],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let channel = |label, level, pan, volume, muted| Channel {
        label,
        level,
        muted,
        pan,
        solo: false,
        volume,
    };
    let channels = [
        channel("Voice", MeterValue::Mono(-18.0), 0.0, -4.0, false),
        channel("Guitar", MeterValue::Stereo(-14.0, -20.0), -30.0, -10.0, false),
        channel("Keys", MeterValue::Stereo(-9.0, -12.0), 25.0, 0.0, false),
        channel("Tambourine", MeterValue::Stereo(-26.0, -24.0), 0.0, -16.0, true),
    ];

    cx.new(|_| AMixer { channels }).into()
}

/// Returns a handler that changes one channel.
fn change<T: 'static>(
    view: &Entity<AMixer>,
    index: usize,
    set: fn(&mut Channel, T),
) -> impl Fn(T, &mut Window, &mut App) + 'static {
    let view = view.clone();

    move |value, _, cx| {
        view.update(cx, |page, cx| {
            set(&mut page.channels[index], value);
            cx.notify();
        })
    }
}

impl Render for AMixer {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let strips = self.channels.iter().enumerate().map(|(index, channel)| {
            ChannelStrip::new(channel.label, channel.label)
                .joined(index > 0)
                .level(channel.level)
                .muted(channel.muted)
                .pan(channel.pan)
                .solo(channel.solo)
                .volume(channel.volume)
                .on_muted_change(change(&view, index, |channel, muted| channel.muted = muted))
                .on_pan_change(change(&view, index, |channel, pan| channel.pan = pan))
                .on_solo_change(change(&view, index, |channel, solo| channel.solo = solo))
                .on_volume_change(change(&view, index, |channel, volume| channel.volume = volume))
        });

        div()
            .id("mixer")
            .flex()
            .max_w_full()
            .overflow_x_scroll()
            .children(strips)
    }
}
