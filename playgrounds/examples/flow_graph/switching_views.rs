use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowNode, FlowTone, SegmentedControl,
    SegmentedControlItem,
};

struct SwitchingViews {
    signal: SharedString,
    selected: Option<SharedString>,
}

fn columns() -> [FlowColumn; 3] {
    [
        FlowColumn::new("in", "Inputs"),
        FlowColumn::new("mx", "Mixes"),
        FlowColumn::new("out", "Outputs"),
    ]
}

fn audio_nodes() -> [FlowNode; 6] {
    [
        FlowNode::new("mic", "in", "Microphone"),
        FlowNode::new("music", "in", "Music"),
        FlowNode::new("call", "mx", "Call"),
        FlowNode::new("me", "mx", "Me"),
        FlowNode::new("headset", "out", "Headset"),
        FlowNode::new("mixer", "out", "Mixer mic"),
    ]
}

fn audio_edges() -> [FlowEdge; 5] {
    [
        FlowEdge::new("mic", "call"),
        FlowEdge::new("music", "call")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
        FlowEdge::new("music", "me"),
        FlowEdge::new("me", "headset"),
        FlowEdge::new("call", "mixer"),
    ]
}

fn video_nodes() -> [FlowNode; 4] {
    [
        FlowNode::new("cam", "in", "Camera"),
        FlowNode::new("screen", "in", "Screen"),
        FlowNode::new("call", "mx", "Call"),
        FlowNode::new("virtual", "out", "Virtual camera"),
    ]
}

fn video_edges() -> [FlowEdge; 3] {
    [
        FlowEdge::new("cam", "call"),
        FlowEdge::new("screen", "call"),
        FlowEdge::new("call", "virtual"),
    ]
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SwitchingViews {
        signal: "audio".into(),
        selected: None,
    })
    .into()
}

impl Render for SwitchingViews {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (view, switch) = (cx.entity(), cx.entity());
        let (nodes, edges) = if self.signal == "audio" {
            (audio_nodes().to_vec(), audio_edges().to_vec())
        } else {
            (video_nodes().to_vec(), video_edges().to_vec())
        };
        let graph = FlowGraph::new("views")
            .title("Routing")
            .description("Select a node to follow its path.")
            .columns(columns())
            .nodes(nodes)
            .edges(edges)
            .selected(self.selected.clone())
            .on_select(move |id, _, cx| {
                view.update(cx, |view, cx| {
                    view.selected = id.map(|id| id.to_string().into());
                    cx.notify();
                })
            })
            .actions(
                SegmentedControl::new("signal")
                    .label("Signal")
                    .items([
                        SegmentedControlItem::new("audio", "Audio"),
                        SegmentedControlItem::new("video", "Video"),
                    ])
                    .value(self.signal.clone())
                    .on_value_change(move |value, _, cx| {
                        switch.update(cx, |view, cx| {
                            view.signal = value.clone();
                            view.selected = None;
                            cx.notify();
                        })
                    }),
            );

        div().w_full().h(px(248.0)).child(graph)
    }
}
