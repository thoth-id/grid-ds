use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{FlowAlign, FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowLegendItem};
use grid_gpui::{FlowNode, FlowTone};

const ALIGNS: &[(&str, FlowAlign)] = &[("center", FlowAlign::Center), ("start", FlowAlign::Start)];
const SELECTIONS: &[(&str, Option<&str>)] = &[
    ("none", None),
    ("mic", Some("mic")),
    ("voice", Some("voice")),
];
const COLUMNS: [(&str, &str); 2] = [("in", "Inputs"), ("out", "Channels")];
const NODES: [(&str, &str, &str); 5] = [
    ("mic", "in", "Microphone"),
    ("browser", "in", "Browser"),
    ("music", "in", "Music"),
    ("voice", "out", "Voice"),
    ("media", "out", "Media"),
];
const DESCRIPTION: &str = "Select a node to follow its path.";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: FlowAlign,
    animated: bool,
    header: bool,
    legend: bool,
    selected: Option<&'static str>,
}

const INITIAL: Values = Values {
    align: FlowAlign::Center,
    animated: false,
    header: false,
    legend: true,
    selected: None,
};

struct Playground {
    selected: Option<SharedString>,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        selected: None,
        values: INITIAL,
    })
    .into()
}

fn columns(align: FlowAlign) -> [FlowColumn; 2] {
    COLUMNS.map(|(id, label)| FlowColumn::new(id, label).align(align))
}

fn edges(animated: bool) -> [FlowEdge; 4] {
    [
        FlowEdge::new("mic", "voice").animated(animated),
        FlowEdge::new("browser", "media"),
        FlowEdge::new("music", "media"),
        FlowEdge::new("music", "voice")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

fn legend() -> [FlowLegendItem; 2] {
    [
        FlowLegendItem::new("Active send"),
        FlowLegendItem::new("Muted")
            .style(FlowEdgeStyle::Dashed)
            .tone(FlowTone::Muted),
    ]
}

/// Returns the code of a graph with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["FlowColumn", "FlowEdge", "FlowEdgeStyle", "FlowGraph"];
    let mut calls = String::new();

    if values.align != FlowAlign::Center {
        names.push("FlowAlign");
    }

    if values.legend {
        names.push("FlowLegendItem");
    }

    names.extend(["FlowNode", "FlowTone"]);

    if values.header {
        calls.push_str("\n    .title(\"Routing\")");
        calls.push_str(&format!("\n    .description({DESCRIPTION:?})"));
    }

    let align = if values.align == FlowAlign::Center {
        String::new()
    } else {
        format!(".align(FlowAlign::{:?})", values.align)
    };
    let columns: String = COLUMNS
        .iter()
        .map(|(id, label)| format!("\n        FlowColumn::new({id:?}, {label:?}){align},"))
        .collect();
    let nodes: String = NODES
        .iter()
        .map(|(id, column, title)| {
            format!("\n        FlowNode::new({id:?}, {column:?}, {title:?}),")
        })
        .collect();
    let animated = if values.animated {
        ".animated(true)"
    } else {
        ""
    };
    let muted = "\n            .style(FlowEdgeStyle::Dashed)\n            .tone(FlowTone::Muted)";

    calls.push_str(&format!("\n    .columns([{columns}\n    ])"));
    calls.push_str(&format!("\n    .nodes([{nodes}\n    ])"));
    calls.push_str(&format!(
        "\n    .edges([\n        FlowEdge::new(\"mic\", \"voice\"){animated},\n        \
         FlowEdge::new(\"browser\", \"media\"),\n        FlowEdge::new(\"music\", \
         \"media\"),\n        FlowEdge::new(\"music\", \"voice\"){muted},\n    ])"
    ));

    if values.legend {
        calls.push_str(&format!(
            "\n    .legend([\n        FlowLegendItem::new(\"Active send\"),\n        \
             FlowLegendItem::new(\"Muted\"){muted},\n    ])"
        ));
    }

    calls.push_str(
        "\n    .selected(selected.clone())\n    .on_select(|id, _, _| {\n        // Keep `id` as \
         the selected card.\n    })",
    );

    let start = match values.selected {
        Some(id) => format!("Some({id:?}.into())"),
        None => "None".into(),
    };

    format!(
        "{}\n\n// `selected` is the `Option<SharedString>` your view keeps. It starts as \
         {start}.\n\nFlowGraph::new(\"routing\"){calls}",
        playground::use_grid(&names)
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let graph = FlowGraph::new("playground-graph")
            .columns(columns(values.align))
            .nodes(NODES.map(|(id, column, title)| FlowNode::new(id, column, title)))
            .edges(edges(values.animated))
            .selected(self.selected.clone())
            .on_select(move |id, _, cx| {
                view.update(cx, |view, cx| {
                    view.selected = id.map(|id| id.to_string().into());
                    cx.notify();
                })
            })
            .when(values.header, |graph| {
                graph.title("Routing").description(DESCRIPTION)
            })
            .when(values.legend, |graph| graph.legend(legend()));
        let props = vec![
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
                cx,
            ),
            playground::segmented(
                "selected",
                SELECTIONS,
                values.selected,
                |view: &mut Self, value| {
                    view.values.selected = value;
                    view.selected = value.map(SharedString::from);
                },
                cx,
            ),
            playground::switch(
                "header",
                values.header,
                false,
                |view: &mut Self, value| view.values.header = value,
                cx,
            ),
            playground::switch(
                "legend",
                values.legend,
                false,
                |view: &mut Self, value| view.values.legend = value,
                cx,
            ),
            playground::switch(
                "animated",
                values.animated,
                false,
                |view: &mut Self, value| view.values.animated = value,
                cx,
            ),
        ];
        let is_changed =
            values != INITIAL || self.selected.as_deref() != INITIAL.selected;

        playground::frame(
            "flow-graph-playground",
            div().w_full().h(px(340.0)).child(graph),
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.selected = None;
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::{"));
        assert!(code.contains("FlowLegendItem"));
        assert!(!code.contains("FlowAlign"));
        assert!(!code.contains(".title("));
        assert!(!code.contains(".animated("));
        assert!(code.contains("It starts as None."));
    }

    #[test]
    fn every_name_used_is_imported() {
        let code = code(&Values {
            align: FlowAlign::Start,
            legend: false,
            selected: Some("mic"),
            ..INITIAL
        });
        let imports = code.split(';').next().unwrap_or_default();

        for name in ["FlowAlign", "FlowColumn", "FlowEdge", "FlowEdgeStyle", "FlowGraph"] {
            assert!(imports.contains(name));
        }

        assert!(imports.contains("FlowNode") && imports.contains("FlowTone"));
        assert!(!code.contains("FlowLegendItem"));
        assert!(code.contains("It starts as Some(\"mic\".into())."));
    }
}
