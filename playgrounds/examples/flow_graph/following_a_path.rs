use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{FlowColumn, FlowEdge, FlowGraph, FlowNode};

const NODES: [(&str, &str, &str); 6] = [
    ("web", "app", "Web app"),
    ("mobile", "app", "Mobile app"),
    ("api", "svc", "API"),
    ("worker", "svc", "Worker"),
    ("db", "data", "Database"),
    ("files", "data", "File storage"),
];

struct FollowingAPath {
    selected: Option<SharedString>,
}

fn columns() -> [FlowColumn; 3] {
    [
        FlowColumn::new("app", "Apps"),
        FlowColumn::new("svc", "Services"),
        FlowColumn::new("data", "Stores"),
    ]
}

fn nodes() -> [FlowNode; 6] {
    NODES.map(|(id, column, title)| FlowNode::new(id, column, title))
}

fn edges() -> [FlowEdge; 6] {
    [
        FlowEdge::new("web", "api"),
        FlowEdge::new("mobile", "api"),
        FlowEdge::new("web", "worker"),
        FlowEdge::new("api", "db"),
        FlowEdge::new("worker", "db"),
        FlowEdge::new("worker", "files"),
    ]
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| FollowingAPath {
        selected: Some("worker".into())
    })
    .into()
}

impl Render for FollowingAPath {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let title = NODES
            .iter()
            .find(|(id, _, _)| self.selected.as_deref() == Some(*id))
            .map_or("nothing", |(_, _, title)| title);
        let graph = FlowGraph::new("path")
            .label("Services")
            .columns(columns())
            .nodes(nodes())
            .edges(edges())
            .selected(self.selected.clone())
            .on_select(move |id, _, cx| {
                view.update(cx, |view, cx| {
                    view.selected = id.map(|id| id.to_string().into());
                    cx.notify();
                })
            });

        div()
            .w_full()
            .h(px(216.0))
            .child(graph)
            .child(format!("Selected: {title}"))
    }
}
