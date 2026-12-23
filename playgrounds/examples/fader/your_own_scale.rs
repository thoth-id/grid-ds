use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::Fader;

struct YourOwnScale {
    trim: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| YourOwnScale { trim: 0.0 }).into()
}

impl Render for YourOwnScale {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Fader::new("trim")
            .label("Input trim")
            .max(12.0)
            .step(1.0)
            .ticks([6.0, 0.0, -6.0, -18.0, -36.0])
            .format(|db| {
                if db <= -60.0 {
                    "Off".into()
                } else {
                    format!("{db} dB").into()
                }
            })
            .value(self.trim)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |page, cx| {
                    page.trim = value;
                    cx.notify();
                })
            })
    }
}
