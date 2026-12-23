use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, Resizable, ResizablePanel, tokens};

struct ControlledSizes {
    sizes: [f32; 2],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ControlledSizes {
        sizes: [30.0, 70.0],
    })
    .into()
}

impl Render for ControlledSizes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let reset = view.clone();
        let text = |text: &'static str| div().p(px(12.0)).child(text);
        let [files, editor] = self.sizes;

        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(
                div().w_full().h(px(160.0)).child(
                    Resizable::new("controlled")
                        .sizes(self.sizes)
                        .on_layout(move |sizes, _, cx| {
                            let next = [sizes[0], sizes[1]];

                            view.update(cx, |view, cx| {
                                view.sizes = next;
                                cx.notify();
                            })
                        })
                        .panel(ResizablePanel::new().label("files").child(text("Files")))
                        .panel(ResizablePanel::new().label("editor").child(text("Editor"))),
                ),
            )
            .child(format!(
                "Files {}%, editor {}%.",
                files.round(),
                editor.round()
            ))
            .child(
                Button::new("reset-sizes", "Reset sizes").on_click(move |_, _, cx| {
                    reset.update(cx, |view, cx| {
                        view.sizes = [30.0, 70.0];
                        cx.notify();
                    })
                }),
            )
    }
}
