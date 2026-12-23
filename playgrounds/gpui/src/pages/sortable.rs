use super::{captioned, row};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, Badge, Sortable, SortableLayout, StyledExt, Tone, tokens};

#[derive(Clone)]
struct Task {
    id: &'static str,
    label: &'static str,
    tone: Tone,
    status: &'static str,
}

#[derive(Clone)]
struct Widget {
    id: &'static str,
    label: &'static str,
    value: &'static str,
}

#[derive(Clone)]
struct Link {
    id: &'static str,
    label: &'static str,
    in_use: bool,
    locked: bool,
}

fn link(id: &'static str, label: &'static str, in_use: bool, locked: bool) -> Link {
    Link {
        id,
        label,
        in_use,
        locked,
    }
}

fn task(id: &'static str, label: &'static str, tone: Tone, status: &'static str) -> Task {
    Task {
        id,
        label,
        tone,
        status,
    }
}

fn widget(id: &'static str, label: &'static str, value: &'static str) -> Widget {
    Widget { id, label, value }
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "States", view: states },
];

#[derive(Clone)]
struct Step {
    id: &'static str,
    label: &'static str,
}

/// One list of a specimen tab.
struct Spec {
    caption: &'static str,
    width: f32,
    layout: SortableLayout,
    handle: bool,
    disabled: bool,
    lock_done: bool,
}

const fn spec(caption: &'static str, width: f32, layout: SortableLayout) -> Spec {
    Spec {
        caption,
        width,
        layout,
        handle: false,
        disabled: false,
        lock_done: false,
    }
}

const LAYOUTS: &[Spec] = &[
    spec("Vertical", 260.0, SortableLayout::Vertical),
    spec("Horizontal", 560.0, SortableLayout::Horizontal),
    spec("Grid", 340.0, SortableLayout::Grid),
];

const STATES: &[Spec] = &[
    spec("Default", 260.0, SortableLayout::Vertical),
    Spec { handle: true, ..spec("Drag handle", 260.0, SortableLayout::Vertical) },
    Spec { handle: true, lock_done: true, ..spec("Locked: Done", 260.0, SortableLayout::Vertical) },
    Spec { disabled: true, ..spec("Disabled", 260.0, SortableLayout::Vertical) },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    lists("layout", LAYOUTS, cx)
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    lists("state", STATES, cx)
}

fn lists(prefix: &'static str, specs: &'static [Spec], cx: &mut App) -> AnyView {
    let steps = vec![
        Step { id: "backlog", label: "Backlog" },
        Step { id: "progress", label: "In progress" },
        Step { id: "review", label: "In review" },
        Step { id: "done", label: "Done" },
    ];

    cx.new(|_| Lists {
        prefix,
        specs,
        items: specs.iter().map(|_| steps.clone()).collect(),
    })
    .into()
}

/// The specimen lists of a tab, each with the order it was dragged to.
struct Lists {
    prefix: &'static str,
    specs: &'static [Spec],
    items: Vec<Vec<Step>>,
}

impl Render for Lists {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let prefix = self.prefix;

        row().children(self.specs.iter().enumerate().map(|(index, spec)| {
            let page = page.clone();
            let sortable = Sortable::new((prefix, index), |step: &Step| step.id.into())
                .label(spec.caption)
                .layout(spec.layout)
                .handle(spec.handle)
                .disabled(spec.disabled)
                .items(self.items[index].clone())
                .item_label(|step| step.label.into())
                .on_items_change(move |items, _, cx| {
                    page.update(cx, |page, cx| {
                        page.items[index] = items;
                        cx.notify();
                    })
                })
                .render_item(|step, _, _| div().child(step.label).into_any_element());
            let sortable = if spec.layout == SortableLayout::Grid {
                sortable.min_width(px(150.0))
            } else {
                sortable
            };
            let sortable = if spec.lock_done {
                sortable.locked(|step| step.id == "done")
            } else {
                sortable
            };

            captioned(spec.caption, cx, [div().w(px(spec.width)).child(sortable).into_any_element()])
        }))
    }
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        links: vec![
            link("wifi", "Office Wi-Fi", true, false),
            link("eth", "Ethernet", false, false),
            link("lte", "Mobile hotspot", false, false),
            link("sat", "Satellite link", false, true),
            link("off", "Offline mode", false, true),
        ],
        tasks: vec![
            task("a", "Write changelog", Tone::Success, "Done"),
            task("b", "Run migrations on staging", Tone::Warning, "In progress"),
            task("c", "Update the pricing page", Tone::Neutral, "To do"),
            task("d", "Announce to customers", Tone::Neutral, "To do"),
        ],
        widgets: vec![
            widget("rev", "Revenue", "R$ 48.2k"),
            widget("cus", "Customers", "1,284"),
            widget("chu", "Churn", "2.1%"),
            widget("tic", "Open tickets", "37"),
        ],
    })
    .into()
}

struct Page {
    links: Vec<Link>,
    tasks: Vec<Task>,
    widgets: Vec<Widget>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (tasks_page, widgets_page) = (page.clone(), page.clone());
        let colors = cx.theme().colors.clone();
        let ranks: Vec<&'static str> = self.links.iter().map(|link| link.id).collect();

        div()
            .flex()
            .flex_col()
            .gap(px(24.0))
            .max_w(px(900.0))
            .child(
                Sortable::new("tasks", |task: &Task| task.id.into())
                    .label("Release checklist")
                    .handle(true)
                    .items(self.tasks.clone())
                    .item_label(|task| task.label.into())
                    .on_items_change(move |tasks, _, cx| {
                        tasks_page.update(cx, |page, cx| {
                            page.tasks = tasks;
                            cx.notify();
                        })
                    })
                    .render_item(|task, _, _| {
                        div()
                            .flex()
                            .flex_1()
                            .items_center()
                            .gap(tokens::SPACE_3)
                            .child(div().flex_1().child(task.label))
                            .child(Badge::new(task.status).tone(task.tone).dot(task.tone != Tone::Neutral))
                            .into_any_element()
                    }),
            )
            .child(
                Sortable::new("widgets", |widget: &Widget| widget.id.into())
                    .label("Dashboard widgets")
                    .layout(SortableLayout::Grid)
                    .min_width(px(150.0))
                    .items(self.widgets.clone())
                    .item_label(|widget| widget.label.into())
                    .on_items_change(move |widgets, _, cx| {
                        widgets_page.update(cx, |page, cx| {
                            page.widgets = widgets;
                            cx.notify();
                        })
                    })
                    .render_item({
                        let muted = colors.ink_muted;

                        move |widget, _, _| {
                            div()
                                .flex()
                                .flex_col()
                                .child(div().text_color(muted).child(widget.label))
                                .child(
                                    div()
                                        .text_style(tokens::TEXT_H2)
                                        .child(widget.value),
                                )
                                .into_any_element()
                        }
                    }),
            )
            .child(
                Sortable::new("links", |link: &Link| link.id.into())
                    .label("Connection priority")
                    .handle(true)
                    .items(self.links.clone())
                    .item_label(|link| link.label.into())
                    .locked(|link| link.locked)
                    .on_items_change(move |links, _, cx| {
                        page.update(cx, |page, cx| {
                            page.links = links;
                            cx.notify();
                        })
                    })
                    .render_item({
                        let muted = colors.ink_muted;

                        move |link, _, _| {
                            let rank = ranks.iter().position(|id| *id == link.id).unwrap_or(0) + 1;

                            div()
                                .flex()
                                .flex_1()
                                .items_center()
                                .gap(tokens::SPACE_3)
                                .child(
                                    div()
                                        .w(px(20.0))
                                        .font_family(tokens::FONT_MONO)
                                        .text_color(muted)
                                        .child(rank.to_string()),
                                )
                                .child(div().flex_1().child(link.label))
                                .when(link.in_use, |row| row.child(Badge::new("In use").tone(Tone::Success).dot(true)))
                                .into_any_element()
                        }
                    }),
            )
    }
}
