use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowLegendItem, FlowNode, FlowTone};

struct StatesAndLiveSignal {
    selected: Option<SharedString>,
}

fn columns() -> [FlowColumn; 3] {
    [
        FlowColumn::new("in", "Inputs"),
        FlowColumn::new("mx", "Mix"),
        FlowColumn::new("out", "Outputs"),
    ]
}

fn nodes() -> [FlowNode; 5] {
    [
        FlowNode::new("mic", "in", "Microphone")
            .subtitle("Clipping")
            .tone(FlowTone::Danger),
        FlowNode::new("line", "in", "Line in")
            .subtitle("Peak -12 dB"),
        FlowNode::new("main", "mx", "Main mix")
            .subtitle("Near limit")
            .tone(FlowTone::Warning),
        FlowNode::new("stream", "out", "Stream")
            .subtitle("Live")
            .tone(FlowTone::Success),
        FlowNode::new("record", "out", "Recording")
            .subtitle("Off")
            .tone(FlowTone::Muted),
    ]
}

fn edges() -> [FlowEdge; 4] {
    [
        FlowEdge::new("mic", "main").tone(FlowTone::Danger),
        FlowEdge::new("line", "main").animated(true),
        FlowEdge::new("main", "stream").animated(true),
        FlowEdge::new("main", "record")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

fn legend() -> [FlowLegendItem; 3] {
    [
        FlowLegendItem::new("Signal"),
        FlowLegendItem::new("Clipping").tone(FlowTone::Danger),
        FlowLegendItem::new("Off")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| StatesAndLiveSignal {
        selected: None
    })
    .into()
}

impl Render for StatesAndLiveSignal {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let graph = FlowGraph::new("states")
            .label("Signal states")
            .columns(columns())
            .nodes(nodes())
            .edges(edges())
            .legend(legend())
            .selected(self.selected.clone())
            .on_select(move |id, _, cx| {
                view.update(cx, |view, cx| {
                    view.selected = id.map(|id| id.to_string().into());
                    cx.notify();
                })
            });

        div().w_full().h(px(240.0)).child(graph)
    }
}
