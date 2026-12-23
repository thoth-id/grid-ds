use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{IconName, Toggle, tokens};

struct Devices {
    camera: bool,
    microphone: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Devices {
        camera: true,
        microphone: false,
    })
    .into()
}

impl Render for Devices {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (camera, microphone) = (cx.entity(), cx.entity());

        div()
            .flex()
            .gap(tokens::SPACE_3)
            .child(
                Toggle::new("camera", "Camera")
                    .icon(IconName::Videocam)
                    .pressed(self.camera)
                    .on_pressed_change(move |pressed, _, cx| {
                        camera.update(cx, |devices, cx| {
                            devices.camera = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Toggle::new("microphone", "Microphone")
                    .icon(IconName::Mic)
                    .pressed(self.microphone)
                    .on_pressed_change(move |pressed, _, cx| {
                        microphone.update(cx, |devices, cx| {
                            devices.microphone = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Toggle::new("monitor", "Monitor")
                    .icon(IconName::Headphones)
                    .disabled(true),
            )
    }
}
