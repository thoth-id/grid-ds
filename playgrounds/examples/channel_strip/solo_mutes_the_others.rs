use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::ChannelStrip;

const CHANNELS: [&str; 3] = ["Host", "Guest", "Jingle"];

struct SoloMutesTheOthers {
    muted: [bool; 3],
    soloed: [bool; 3],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SoloMutesTheOthers {
        muted: [false; 3],
        soloed: [false, true, false],
    })
    .into()
}

impl Render for SoloMutesTheOthers {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let has_solo = self.soloed.contains(&true);
        let strips = CHANNELS.into_iter().enumerate().map(|(index, name)| {
            let (on_muted, on_solo) = (view.clone(), view.clone());

            let is_silenced = has_solo && !self.soloed[index];

            ChannelStrip::new(name, name)
                .joined(index > 0)
                .level(-18.0)
                .muted(is_silenced || self.muted[index])
                .solo(self.soloed[index])
                .on_muted_change(move |muted, _, cx| {
                    // Mute stays as it was while another solo silences the channel.
                    if is_silenced {
                        return;
                    }

                    on_muted.update(cx, |page, cx| {
                        page.muted[index] = muted;
                        cx.notify();
                    })
                })
                .on_solo_change(move |solo, _, cx| {
                    on_solo.update(cx, |page, cx| {
                        page.soloed[index] = solo;
                        cx.notify();
                    })
                })
        });

        div()
            .id("solo")
            .flex()
            .max_w_full()
            .overflow_x_scroll()
            .children(strips)
    }
}
