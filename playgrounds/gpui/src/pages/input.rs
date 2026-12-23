use super::matrix;
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    Input, InputEmail, InputPassword, InputSearch, InputState, InputTel, InputTextArea, InputUrl,
    Size, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Types", view: types },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

/// The states of a matrix of inputs, filled in row by row, and how it draws them.
struct Specimen {
    states: Vec<Entity<InputState>>,
    render: fn(&[Entity<InputState>], &App) -> Div,
}

impl Specimen {
    fn view(
        values: &[&str],
        multi_line: &[usize],
        render: fn(&[Entity<InputState>], &App) -> Div,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyView {
        cx.new(|cx| Specimen {
            states: values
                .iter()
                .enumerate()
                .map(|(index, value)| {
                    cx.new(|cx| {
                        let state = if multi_line.contains(&index) {
                            InputState::multi_line(window, cx)
                        } else {
                            InputState::new(window, cx)
                        };

                        state.with_value(*value, window, cx)
                    })
                })
                .collect(),
            render,
        })
        .into()
    }
}

impl Render for Specimen {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        (self.render)(&self.states, cx)
    }
}

fn cell(input: impl IntoElement, width: f32) -> AnyElement {
    div().w(px(width)).child(input).into_any_element()
}

fn types(window: &mut Window, cx: &mut App) -> AnyView {
    let filled = ["Q4 report", "ana@acme.com.br", "secret123", "Acme", "11912345678", "acme.com.br"];
    let values: Vec<&str> = filled
        .iter()
        .flat_map(|value| ["", *value])
        .chain(["", "Anything the team should know"])
        .collect();

    Specimen::view(&values, &[12, 13], render_types, window, cx)
}

fn render_types(states: &[Entity<InputState>], cx: &App) -> Div {
    let rows = ["Text", "Email", "Password", "Search", "Tel", "URL", "TextArea"];

    matrix(&["empty", "filled"], &rows, cx, |row, col| {
        let id = ("type", row * 2 + col);
        let state = &states[row * 2 + col];
        let label = rows[row];

        match row {
            0 => cell(Input::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            1 => cell(InputEmail::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            2 => cell(InputPassword::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            3 => cell(InputSearch::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            4 => cell(InputTel::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            5 => cell(InputUrl::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
            _ => cell(InputTextArea::new(id, state).aria_label(label).placeholder("Placeholder"), 240.0),
        }
    })
}

fn sizes(window: &mut Window, cx: &mut App) -> AnyView {
    let values = ["Q4 report", "Q4 report", "Q4 report", "29,00", "29,00", "29,00"];

    Specimen::view(&values, &[], render_sizes, window, cx)
}

fn render_sizes(states: &[Entity<InputState>], cx: &App) -> Div {
    matrix(&["sm", "md", "lg"], &["plain", "affixes"], cx, |row, col| {
        let size = [Size::Sm, Size::Md, Size::Lg][col];
        let id = ("size", row * 3 + col);
        let state = &states[row * 3 + col];

        if row == 0 {
            cell(Input::new(id, state).aria_label("Name").size(size), 220.0)
        } else {
            cell(
                Input::new(id, state)
                    .aria_label("Price")
                    .size(size)
                    .prefix("R$")
                    .suffix("per month"),
                220.0,
            )
        }
    })
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    let values = [
        "Value", "Value", "", "", "Value", "Value", "Value", "Value", "Value", "Value", "Value", "Value",
    ];

    Specimen::view(&values, &[1, 3, 5, 7, 9, 11], render_states, window, cx)
}

fn render_states(states: &[Entity<InputState>], cx: &App) -> Div {
    let rows = ["default", "required", "hint", "error", "locked", "disabled"];

    matrix(&["Input", "TextArea"], &rows, cx, |row, col| {
        let id = ("state", row * 2 + col);
        let state = &states[row * 2 + col];

        macro_rules! input {
            ($input:expr) => {{
                let input = $input.label("Label");

                match row {
                    1 => cell(input.required(true).placeholder("Cannot be empty"), 240.0),
                    2 => cell(input.hint("Shown on invoices."), 240.0),
                    3 => cell(input.error("Enter a valid value."), 240.0),
                    4 => cell(input.locked(true), 240.0),
                    5 => cell(input.disabled(true), 240.0),
                    _ => cell(input, 240.0),
                }
            }};
        }

        if col == 0 {
            input!(Input::new(id, state))
        } else {
            input!(InputTextArea::new(id, state))
        }
    })
}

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
