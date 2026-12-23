use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{IconButton, IconName, Toggle, ToggleGroup, ToggleGroupItem, Toolbar};

struct Recording {
    armed: bool,
    filter: Vec<SharedString>,
    monitored: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Recording {
        armed: true,
        filter: vec!["low-cut".into()],
        monitored: false,
    })
    .into()
}

impl Render for Recording {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (armed, monitored, filter) = (cx.entity(), cx.entity(), cx.entity());

        Toolbar::new("recording")
            .label("Recording")
            .child(
                Toggle::new("arm", "Arm microphone")
                    .icon(IconName::Mic)
                    .icon_only(true)
                    .pressed(self.armed)
                    .on_pressed_change(move |pressed, _, cx| {
                        armed.update(cx, |recording, cx| {
                            recording.armed = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Toggle::new("monitor", "Monitor input")
                    .icon(IconName::Headphones)
                    .icon_only(true)
                    .pressed(self.monitored)
                    .when(self.armed, |toggle| toggle.divided(Axis::Horizontal))
                    .on_pressed_change(move |pressed, _, cx| {
                        monitored.update(cx, |recording, cx| {
                            recording.monitored = pressed;
                            cx.notify();
                        })
                    }),
            )
            .separator()
            .child(
                ToggleGroup::new("filter")
                    .label("Audio filter")
                    .multiple(false)
                    .items([
                        ToggleGroupItem::new("low-cut", "Low cut"),
                        ToggleGroupItem::new("de-ess", "De-ess"),
                    ])
                    .value(self.filter.clone())
                    .on_value_change(move |value, _, cx| {
                        filter.update(cx, |recording, cx| {
                            recording.filter = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
            .separator()
            .child(IconButton::new("volume", "Volume", IconName::VolumeUp))
            .child(IconButton::new("settings", "Settings", IconName::Tune))
            .child(IconButton::new("save", "Save take", IconName::Save).disabled(true))
    }
}
