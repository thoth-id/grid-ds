use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::Sortable;

#[derive(Clone)]
struct Step {
    id: &'static str,
    label: &'static str,
}

struct ReorderAList {
    steps: Vec<Step>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let steps = [
        ("changelog", "Write the changelog"),
        ("staging", "Run migrations on staging"),
        ("pricing", "Update the pricing page"),
        ("announce", "Announce to customers"),
    ]
    .map(|(id, label)| Step { id, label })
    .to_vec();

    cx.new(|_| ReorderAList { steps }).into()
}

impl Render for ReorderAList {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let list = Sortable::new("release", |step: &Step| step.id.into())
            .label("Release steps")
            .items(self.steps.clone())
            .item_label(|step| step.label.into())
            .render_item(|step, _, _| div().child(step.label).into_any_element())
            .on_items_change(move |steps, _, cx| {
                view.update(cx, |view, cx| {
                    view.steps = steps;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(480.0)).child(list)
    }
}
