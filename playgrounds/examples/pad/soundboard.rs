use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Group, GroupLayout, IconName, Pad};

const SOUNDS: [(&str, &str, &str, IconName); 3] = [
    ("Q", "Applause", "0:06", IconName::VolumeUp),
    ("W", "Drum roll", "0:04", IconName::MusicNote),
    ("E", "Rimshot", "0:02", IconName::GraphicEq),
];

struct Soundboard {
    playing: &'static str,
}

impl Soundboard {
    fn play(&mut self, label: &'static str, cx: &mut Context<Self>) {
        self.playing = if self.playing == label { "" } else { label };
        cx.notify();
    }
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Soundboard { playing: "" }).into()
}

impl Render for Soundboard {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let pads = SOUNDS.map(|(key, label, meta, icon)| {
            let view = cx.entity();

            Pad::new(label, label)
                .active(self.playing == label)
                .icon(icon)
                .meta(meta)
                .progress(40.0)
                .shortcut(key)
                .on_trigger(move |_, cx| view.update(cx, |board, cx| board.play(label, cx)))
        });

        // Grid draws the key caps and leaves the keys to the app.
        div()
            .w_full()
            .max_w(px(560.0))
            .on_key_down(cx.listener(|board, event: &gpui::KeyDownEvent, _, cx| {
                let keystroke = &event.keystroke;
                let sound = SOUNDS
                    .iter()
                    .find(|sound| sound.0.eq_ignore_ascii_case(&keystroke.key));

                if let Some(sound) = sound
                    && !keystroke.modifiers.control
                    && !keystroke.modifiers.platform
                    && !keystroke.modifiers.alt
                {
                    board.play(sound.1, cx);
                }
            }))
            .child(
                Group::new("sounds")
                    .label("Soundboard")
                    .layout(GroupLayout::Grid)
                    .min_width(px(160.0))
                    .pads(pads),
            )
    }
}
