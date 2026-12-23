use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowLegendItem, FlowNode, FlowTone, IconName,
};

struct ASmallFlow {
    selected: Option<SharedString>,
}

fn columns() -> [FlowColumn; 3] {
    [
        FlowColumn::new("in", "Inputs"),
        FlowColumn::new("ch", "Channels"),
        FlowColumn::new("out", "Outputs"),
    ]
}

fn nodes() -> [FlowNode; 7] {
    [
        FlowNode::new("mic", "in", "Microphone")
            .subtitle("Built-in")
            .icon(IconName::Mic),
        FlowNode::new("browser", "in", "Browser")
            .subtitle("App")
            .icon(IconName::Public),
        FlowNode::new("music", "in", "Music")
            .subtitle("App")
            .icon(IconName::MusicNote),
        FlowNode::new("voice", "ch", "Voice")
            .subtitle("1 input")
            .icon(IconName::ChatBubble),
        FlowNode::new("media", "ch", "Media")
            .subtitle("2 inputs")
            .icon(IconName::GraphicEq),
        FlowNode::new("speakers", "out", "Speakers")
            .subtitle("Master 100%")
            .icon(IconName::Speaker),
        FlowNode::new("stream", "out", "Stream")
            .subtitle("Master 0%")
            .icon(IconName::Sensors)
            .tone(FlowTone::Muted),
    ]
}

fn edges() -> [FlowEdge; 7] {
    [
        FlowEdge::new("mic", "voice"),
        FlowEdge::new("browser", "media"),
        FlowEdge::new("music", "media"),
        FlowEdge::new("voice", "speakers"),
        FlowEdge::new("media", "speakers"),
        FlowEdge::new("voice", "stream")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
        FlowEdge::new("media", "stream")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

fn legend() -> [FlowLegendItem; 2] {
    [
        FlowLegendItem::new("Active send"),
        FlowLegendItem::new("Muted or at 0%")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ASmallFlow {
        selected: None
    })
    .into()
}

impl Render for ASmallFlow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let graph = FlowGraph::new("small-flow")
            .label("Audio routing")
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

        div().w_full().h(px(280.0)).child(graph)
    }
}
