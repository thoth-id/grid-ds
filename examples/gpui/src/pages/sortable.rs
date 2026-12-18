use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, Badge, Sortable, SortableLayout, Tone, tokens};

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
                                        .text_size(px(24.0))
                                        .line_height(px(32.0))
                                        .font_weight(FontWeight::MEDIUM)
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
