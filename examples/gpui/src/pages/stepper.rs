use super::{block, column, row, still};
use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{ActiveTheme, Button, ButtonVariant, Stepper, StepperStep, StyledExt, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Progress", view: progress },
    super::Tab { label: "Orientation", view: orientation },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page { current: 1 }).into()
}

struct Page {
    current: usize,
}

const COPY: [(&str, &str); 4] = [
    ("Create your account", "Maria Souza, maria@acme.com.br"),
    ("Choose a plan", "Team: R$ 49,00 per seat each month, billed annually."),
    ("Payment method", "Visa ending in 4242, billed to Acme Ltda."),
    ("Review your order", "5 seats on the Team plan, total R$ 2.940,00 per year."),
];

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (back, next) = (page.clone(), page.clone());
        let steps = [
            StepperStep::new("Account").description("Name and email"),
            StepperStep::new("Plan").description("Pick a tier"),
            StepperStep::new("Payment").description("Card or Pix"),
            StepperStep::new("Review").description("Confirm order"),
        ];
        let (title, body) = COPY[self.current];
        let colors = &cx.theme().colors;

        column()
            .w(px(760.0))
            .gap(px(16.0))
            .child(
                Stepper::new("checkout")
                    .label("Checkout")
                    .steps(steps)
                    .current(self.current)
                    .on_step_click(move |index, _, cx| {
                        page.update(cx, |page, cx| {
                            page.current = index;
                            cx.notify();
                        })
                    }),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_3)
                    .min_h(px(114.0))
                    .p(tokens::SPACE_4)
                    .border_1()
                    .border_color(colors.line)
                    .child(div().text_style(tokens::TEXT_H3).child(title))
                    .child(
                        div()
                            .text_size(px(13.0))
                            .line_height(px(20.0))
                            .text_color(colors.ink_muted)
                            .child(body),
                    ),
            )
            .child(
                div()
                    .flex()
                    .justify_between()
                    .child(
                        Button::new("back", "Back")
                            .disabled(self.current == 0)
                            .on_click(move |_, _, cx| {
                                back.update(cx, |page, cx| {
                                    page.current -= 1;
                                    cx.notify();
                                })
                            }),
                    )
                    .child(
                        Button::new("next", if self.current == 3 { "Place order" } else { "Next" })
                            .variant(ButtonVariant::Primary)
                            .on_click(move |_, _, cx| {
                                next.update(cx, |page, cx| {
                                    page.current = (page.current + 1).min(3);
                                    cx.notify();
                                })
                            }),
                    ),
            )
            .child(
                div().w(px(260.0)).child(
                    Stepper::new("import")
                        .label("Import")
                        .orientation(Axis::Vertical)
                        .current(1)
                        .steps([
                            StepperStep::new("Upload file").description("customers.csv, 1,204 rows"),
                            StepperStep::new("Map columns")
                                .description("2 columns not matched")
                                .error(true),
                            StepperStep::new("Validate"),
                        ]),
                ),
            )
    }
}

fn steps() -> [StepperStep; 4] {
    [
        StepperStep::new("Account").description("Name and email"),
        StepperStep::new("Plan").description("Pick a tier"),
        StepperStep::new("Payment").description("Card or Pix"),
        StepperStep::new("Review").description("Confirm order"),
    ]
}

fn progress(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let stepper = |id: &'static str, current: usize| {
                div()
                    .w(px(760.0))
                    .child(Stepper::new(id).label(id).steps(steps()).current(current))
            };

            column()
                .gap(tokens::SPACE_6)
                .child(block("First step", stepper("First", 0), cx))
                .child(block("Second step", stepper("Second", 1), cx))
                .child(block("Last step", stepper("Last", 3), cx))
                .child(block("Done", stepper("Done", 4), cx))
        },
        cx,
    )
}

fn import_steps() -> [StepperStep; 3] {
    [
        StepperStep::new("Upload file").description("customers.csv, 1,204 rows"),
        StepperStep::new("Map columns")
            .description("2 columns not matched")
            .error(true),
        StepperStep::new("Validate"),
    ]
}

fn orientation(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .items_start()
                .child(block(
                    "Horizontal",
                    div().w(px(520.0)).child(
                        Stepper::new("horizontal")
                            .label("Horizontal")
                            .steps(import_steps())
                            .current(1),
                    ),
                    cx,
                ))
                .child(block(
                    "Vertical",
                    div().w(px(260.0)).child(
                        Stepper::new("vertical")
                            .label("Vertical")
                            .orientation(Axis::Vertical)
                            .steps(import_steps())
                            .current(1),
                    ),
                    cx,
                ))
        },
        cx,
    )
}
