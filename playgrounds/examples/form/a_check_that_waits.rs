use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Bind, Form, FormField, FormState, FormSubmit, Input, InputState};
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Profile {
    Username,
}

struct ACheckThatWaits {
    form: Entity<FormState<Profile>>,
    username: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let username = cx.new(|cx| InputState::new(window, cx));
        let form = cx.new(|cx| {
            FormState::new().field(
                FormField::text(Profile::Username, &username)
                    .label("Username")
                    .required(true)
                    // Stands for a request to the server.
                    .validate_async(|value, _, cx| {
                        cx.spawn(async move |cx| {
                            cx.background_executor()
                                .timer(Duration::from_millis(800))
                                .await;

                            (value.to_text() == "ana")
                                .then(|| SharedString::from("This name is taken."))
                        })
                    }),
                window,
                cx,
            )
        });

        ACheckThatWaits { form, username }
    })
    .into()
}

impl Render for ACheckThatWaits {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let form = Form::new("profile", &self.form)
            .child(
                Input::new("username", &self.username)
                    .label("Username")
                    .hint("The name ana is taken.")
                    .required(true)
                    .bind(&self.form, Profile::Username),
            )
            .child(div().flex().child(FormSubmit::new("profile-submit", &self.form).label("Save")));

        div().w(px(360.0)).child(form)
    }
}
