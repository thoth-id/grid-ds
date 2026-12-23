use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{InputPhoto, PickedFile};

struct TakeAPhoto {
    photo: Option<PickedFile>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| TakeAPhoto { photo: None }).into()
}

impl Render for TakeAPhoto {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        InputPhoto::new("profile")
            .label("Profile photo")
            .hint("Your face, in good light.")
            .value(self.photo.clone())
            .on_value_change(move |photo, _, cx| {
                view.update(cx, |view, cx| {
                    view.photo = photo.clone();
                    cx.notify();
                })
            })
    }
}
