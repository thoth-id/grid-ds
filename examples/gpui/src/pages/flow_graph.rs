use super::{is_still, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{
    ActiveTheme, FlowAlign, FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowLegendItem, FlowNode, FlowTone,
    IconName, SegmentedControl, SegmentedControlItem,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Edges", view: edges },
    super::Tab { label: "Tones", view: tones },
];

fn frame(height: f32, id: &'static str, nodes: Vec<FlowNode>, edges: Vec<FlowEdge>, cx: &App) -> Div {
    div()
        .w(px(640.0))
        .h(px(height))
        .overflow_hidden()
        .border_1()
        .border_color(cx.theme().colors.line)
        .child(
            FlowGraph::new(id)
                .columns([FlowColumn::new("a", "Source"), FlowColumn::new("b", "Target")])
                .nodes(nodes)
                .edges(edges)
                .still(is_still()),
        )
}

fn edges(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let styles = [
                ("Solid", FlowEdgeStyle::Solid),
                ("Dashed", FlowEdgeStyle::Dashed),
                ("Dotted", FlowEdgeStyle::Dotted),
                ("Dash dot", FlowEdgeStyle::DashDot),
                ("Animated", FlowEdgeStyle::Solid),
            ];
            let mut nodes = Vec::new();
            let mut lines = Vec::new();

            for (index, (title, style)) in styles.into_iter().enumerate() {
                nodes.push(FlowNode::new(format!("s{index}"), "a", title));
                nodes.push(FlowNode::new(format!("t{index}"), "b", format!("Target {}", index + 1)));
                lines.push(
                    FlowEdge::new(format!("s{index}"), format!("t{index}"))
                        .style(style)
                        .animated(title == "Animated"),
                );
            }

            frame(335.0, "edges", nodes, lines, cx)
        },
        cx,
    )
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let tones = [
                ("Ink", FlowTone::Ink),
                ("Quiet", FlowTone::Quiet),
                ("Muted", FlowTone::Muted),
                ("Success", FlowTone::Success),
                ("Warning", FlowTone::Warning),
                ("Danger", FlowTone::Danger),
            ];
            let mut nodes = Vec::new();
            let mut lines = Vec::new();

            for (index, (title, tone)) in tones.into_iter().enumerate() {
                nodes.push(FlowNode::new(format!("s{index}"), "a", title).tone(tone));
                nodes.push(FlowNode::new(format!("t{index}"), "b", format!("Target {}", index + 1)));
                lines.push(FlowEdge::new(format!("s{index}"), format!("t{index}")).tone(tone));
            }

            frame(395.0, "tones", nodes, lines, cx)
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        mode: "audio".into(),
        selected: None,
    })
    .into()
}

struct Page {
    mode: SharedString,
    selected: Option<SharedString>,
}

fn columns() -> Vec<FlowColumn> {
    vec![
        FlowColumn::new("in", "Inputs").icon(IconName::Mic).align(FlowAlign::Start),
        FlowColumn::new("ch", "Channels").icon(IconName::GraphicEq),
        FlowColumn::new("mx", "Mixes").icon(IconName::Headphones),
        FlowColumn::new("out", "Outputs").icon(IconName::Speaker),
    ]
}

fn node(id: &'static str, column: &'static str, title: &'static str, subtitle: &'static str, icon: IconName) -> FlowNode {
    FlowNode::new(id, column, title).subtitle(subtitle).icon(icon)
}

fn audio() -> (Vec<FlowNode>, Vec<FlowEdge>) {
    let nodes = vec![
        node("i-mic", "in", "MacBook Pro Microphone", "Built-in", IconName::Mic),
        node("i-all", "in", "All other audio", "System", IconName::VolumeUp),
        node("i-code", "in", "Code", "App", IconName::Code),
        node("i-finder", "in", "Finder", "App", IconName::Folder),
        node("i-chrome", "in", "Google Chrome", "App", IconName::Public),
        node("i-safari", "in", "Safari", "App", IconName::Explore),
        node("i-spotify", "in", "Spotify", "App", IconName::MusicNote),
        node("i-discord", "in", "Discord", "App", IconName::ChatBubble),
        node("c-mic", "ch", "Mic", "1 input", IconName::Mic),
        node("c-sys", "ch", "System", "3 inputs", IconName::VolumeUp),
        node("c-sb", "ch", "Soundboard", "No inputs", IconName::GraphicEq).tone(FlowTone::Muted),
        node("c-web", "ch", "Browser", "2 inputs", IconName::Public),
        node("c-music", "ch", "Music", "1 input", IconName::MusicNote),
        node("c-voice", "ch", "Voice", "1 input", IconName::ChatBubble),
        node("m-me", "mx", "Me", "5 of 6 sends on", IconName::Headphones),
        node("m-call", "mx", "Call", "3 of 6 sends on", IconName::Call),
        node("m-stream", "mx", "Stream", "2 of 3 sends on", IconName::Sensors),
        node("o-spk", "out", "MacBook Pro Speakers", "Master 100%", IconName::Speaker),
        node("o-mic", "out", "Mixer Mic", "Master 80%", IconName::Mic),
        node("o-stream", "out", "Mixer Stream", "Master 0%", IconName::Sensors).tone(FlowTone::Muted),
    ];
    let dotted = |from, to| FlowEdge::new(from, to).style(FlowEdgeStyle::Dotted);
    let dashdot = |from, to| FlowEdge::new(from, to).style(FlowEdgeStyle::DashDot);
    let off = |from, to| {
        FlowEdge::new(from, to)
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted)
    };
    let quiet = |from, to| FlowEdge::new(from, to).tone(FlowTone::Quiet);
    let edges = vec![
        FlowEdge::new("i-mic", "c-mic").animated(true),
        FlowEdge::new("i-all", "c-sys"),
        dotted("i-code", "c-sys"),
        dotted("i-finder", "c-sys"),
        FlowEdge::new("i-chrome", "c-web"),
        dotted("i-safari", "c-web"),
        FlowEdge::new("i-spotify", "c-music"),
        FlowEdge::new("i-discord", "c-voice"),
        FlowEdge::new("c-mic", "m-me"),
        quiet("c-mic", "m-call"),
        dashdot("c-mic", "m-stream"),
        FlowEdge::new("c-sys", "m-me"),
        off("c-sys", "m-stream"),
        off("c-sb", "m-call"),
        off("c-sb", "m-stream"),
        FlowEdge::new("c-web", "m-me"),
        off("c-web", "m-call"),
        FlowEdge::new("c-music", "m-me"),
        dashdot("c-music", "m-stream"),
        FlowEdge::new("c-voice", "m-me"),
        quiet("c-voice", "m-call"),
        FlowEdge::new("m-me", "o-spk").animated(true),
        quiet("m-call", "o-mic"),
        off("m-stream", "o-stream"),
    ];

    (nodes, edges)
}

fn video() -> (Vec<FlowNode>, Vec<FlowEdge>) {
    let nodes = vec![
        node("i-cam", "in", "FaceTime HD Camera", "1080p", IconName::Videocam),
        node("i-scr", "in", "Screen", "Display 1", IconName::DesktopWindows),
        node("c-cam", "ch", "Camera", "1 input", IconName::Videocam),
        node("c-scr", "ch", "Screen share", "1 input", IconName::DesktopWindows),
        node("m-call", "mx", "Call", "2 of 2 sends on", IconName::Call),
        node("m-stream", "mx", "Stream", "1 of 2 sends on", IconName::Sensors),
        node("o-call", "out", "Virtual camera", "Master 100%", IconName::Videocam),
        node("o-stream", "out", "Stream encoder", "Master 100%", IconName::Sensors),
    ];
    let quiet = |from, to| FlowEdge::new(from, to).tone(FlowTone::Quiet);
    let edges = vec![
        FlowEdge::new("i-cam", "c-cam"),
        FlowEdge::new("i-scr", "c-scr"),
        quiet("c-cam", "m-call"),
        quiet("c-scr", "m-call"),
        FlowEdge::new("c-cam", "m-stream")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
        FlowEdge::new("c-scr", "m-stream").style(FlowEdgeStyle::DashDot),
        quiet("m-call", "o-call"),
        FlowEdge::new("m-stream", "o-stream").style(FlowEdgeStyle::DashDot),
    ];

    (nodes, edges)
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (select, switch) = (cx.entity(), cx.entity());
        let (nodes, edges) = if self.mode == "audio" { audio() } else { video() };

        div().child(
            FlowGraph::new("routing")
                .title("Routing")
                .description("Select a node to follow its path.")
                .columns(columns())
                .nodes(nodes)
                .edges(edges)
                .legend([
                    FlowLegendItem::new("Active send"),
                    FlowLegendItem::new("Muted or at 0%")
                        .style(FlowEdgeStyle::Dashed)
                        .tone(FlowTone::Muted),
                    FlowLegendItem::new("Follows another input").style(FlowEdgeStyle::Dotted),
                    FlowLegendItem::new("Call mix").tone(FlowTone::Quiet),
                    FlowLegendItem::new("Stream mix").style(FlowEdgeStyle::DashDot),
                ])
                .still(is_still())
                .selected(self.selected.clone())
                .on_select(move |id, _, cx| {
                    select.update(cx, |page, cx| {
                        page.selected = id.map(|id| id.to_string().into());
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
                        .value(self.mode.clone())
                        .on_value_change(move |value, _, cx| {
                            switch.update(cx, |page, cx| {
                                page.mode = value.clone();
                                page.selected = None;
                                cx.notify();
                            })
                        }),
                ),
        )
    }
}
