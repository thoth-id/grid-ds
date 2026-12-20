use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    Input, InputEmail, InputPassword, InputSearch, InputState, InputTel, InputTextArea, InputUrl,
    Size, tokens,
};

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    project: Entity<InputState>,
    price: Entity<InputState>,
    email: Entity<InputState>,
    password: Entity<InputState>,
    search: Entity<InputState>,
    phone: Entity<InputState>,
    website: Entity<InputState>,
    notes: Entity<InputState>,
    required: Entity<InputState>,
    error: Entity<InputState>,
    disabled: Entity<InputState>,
    locked: Entity<InputState>,
    locked_email: Entity<InputState>,
    small: Entity<InputState>,
    medium: Entity<InputState>,
    large: Entity<InputState>,
}

fn text(value: &str, window: &mut Window, cx: &mut Context<Page>) -> Entity<InputState> {
    cx.new(|cx| InputState::new(window, cx).with_value(value, window, cx))
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            project: text("Q4 report", window, cx),
            price: text("29,00", window, cx),
            email: text("ana@acme", window, cx),
            password: text("secret123", window, cx),
            search: text("Acme", window, cx),
            phone: text("11912345678", window, cx),
            website: text("acme.com.br", window, cx),
            notes: cx.new(|cx| InputState::multi_line(window, cx)),
            required: text("", window, cx),
            error: text("Q4 report", window, cx),
            disabled: text("Not editable", window, cx),
            locked: text("grid.app/p/42", window, cx),
            locked_email: text("ana@acme.com.br", window, cx),
            small: text("size sm", window, cx),
            medium: text("size md", window, cx),
            large: text("size lg", window, cx),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let column = || {
            div()
                .flex()
                .flex_col()
                .flex_none()
                .w(px(270.67))
                .gap(tokens::SPACE_4)
        };

        div()
            .flex()
            .gap(px(24.0))
            .child(
                column()
                    .child(
                        Input::new("project", &self.project)
                            .label("Project name")
                            .hint("Shown on invoices."),
                    )
                    .child(
                        Input::new("price", &self.price)
                            .label("Price")
                            .prefix("R$")
                            .suffix("per month"),
                    )
                    .child(
                        InputEmail::new("email", &self.email)
                            .label("Email")
                            .placeholder("name@company.com"),
                    )
                    .child(InputPassword::new("password", &self.password).label("Password"))
                    .child(
                        InputSearch::new("search", &self.search)
                            .label("Search")
                            .placeholder("Search invoices"),
                    ),
            )
            .child(
                column()
                    .child(InputTel::new("phone", &self.phone).label("Phone"))
                    .child(InputUrl::new("website", &self.website).label("Website"))
                    .child(
                        InputTextArea::new("notes", &self.notes)
                            .label("Notes")
                            .placeholder("Anything the team should know")
                            .hint("Visible to everyone in the project."),
                    )
                    .child(
                        Input::new("required", &self.required)
                            .label("Required")
                            .required(true)
                            .placeholder("Cannot be empty"),
                    )
                    .child(
                        Input::new("error", &self.error)
                            .label("With error")
                            .error("A project with this name already exists."),
                    ),
            )
            .child(
                column()
                    .child(
                        Input::new("disabled", &self.disabled)
                            .label("Disabled")
                            .disabled(true),
                    )
                    .child(
                        Input::new("locked", &self.locked)
                            .label("Locked")
                            .locked(true)
                            .hint("Select and copy it."),
                    )
                    .child(
                        InputEmail::new("locked-email", &self.locked_email)
                            .label("Locked email")
                            .locked(true),
                    )
                    .child(Input::new("small", &self.small).label("Small").size(Size::Sm))
                    .child(
                        Input::new("medium", &self.medium)
                            .label("Medium")
                            .size(Size::Md),
                    )
                    .child(Input::new("large", &self.large).label("Large").size(Size::Lg)),
            )
    }
}
