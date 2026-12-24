use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Group, GroupLayout, IconName, InputState, Pad};

const LABEL: &str = "Applause";
const META: &str = "0:06";
const SHORTCUT: &str = "Q";

const ICONS: &[(&str, Option<IconName>)] = &[
    ("not set", None),
    ("volume_up", Some(IconName::VolumeUp)),
    ("music_note", Some(IconName::MusicNote)),
    ("videocam", Some(IconName::Videocam)),
];
const PROGRESS: &[(&str, u8)] = &[("0", 0), ("40", 40), ("75", 75), ("100", 100)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    active: bool,
    disabled: bool,
    icon: Option<IconName>,
    progress: u8,
    selected: bool,
}

const INITIAL: Values = Values {
    active: false,
    disabled: false,
    icon: Some(IconName::VolumeUp),
    progress: 40,
    selected: false,
};

struct Playground {
    label: Entity<InputState>,
    meta: Entity<InputState>,
    shortcut: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        meta: playground::text_state(META, window, cx),
        shortcut: playground::text_state(SHORTCUT, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a pad with these values, without the ones that are the default.
fn code(values: &Values, label: &str, meta: &str, shortcut: &str) -> String {
    let mut names = vec!["Group", "GroupLayout"];
    let mut calls = String::new();

    if let Some(icon) = values.icon {
        names.push("IconName");
        calls.push_str(&format!("\n            .icon(IconName::{icon:?})"));
    }

    if values.active {
        calls.push_str("\n            .active(true)");

        if values.progress != 0 {
            calls.push_str(&format!("\n            .progress({}.0)", values.progress));
        }
    }

    if !meta.is_empty() {
        calls.push_str(&format!("\n            .meta({meta:?})"));
    }

    if !shortcut.is_empty() {
        calls.push_str(&format!("\n            .shortcut({shortcut:?})"));
    }

    if values.selected {
        calls.push_str("\n            .selected(true)");
    }

    if values.disabled {
        calls.push_str("\n            .disabled(true)");
    }

    names.push("Pad");

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nGroup::new(\"sounds\")\n    .label(\"Soundboard\")\n    .layout(GroupLayout::Grid)\n    .pads([\n        Pad::new(\"pad\", {label:?}){calls},\n    ])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let meta: SharedString = self.meta.read(cx).value();
        let shortcut: SharedString = self.shortcut.read(cx).value();
        let mut pad = Pad::new("playground-pad", label.clone())
            .selected(values.selected)
            .disabled(values.disabled)
            .progress(values.progress.into());

        if values.active {
            pad = pad.active(true);
        }

        if let Some(icon) = values.icon {
            pad = pad.icon(icon);
        }

        if !meta.is_empty() {
            pad = pad.meta(meta.clone());
        }

        if !shortcut.is_empty() {
            pad = pad.shortcut(shortcut.clone());
        }

        let preview = div()
            .w(px(240.0))
            .child(
                Group::new("playground-pads")
                    .label("Soundboard")
                    .layout(GroupLayout::Grid)
                    .pads([pad]),
            );
        let props = vec![
            playground::select(
                "icon",
                ICONS,
                values.icon,
                |view: &mut Self, value| view.values.icon = value,
                cx,
            ),
            playground::switch(
                "active",
                values.active,
                false,
                |view: &mut Self, value| view.values.active = value,
                cx,
            ),
            playground::segmented(
                "progress",
                PROGRESS,
                values.progress,
                |view: &mut Self, value| view.values.progress = value,
                cx,
            ),
            playground::switch(
                "selected",
                values.selected,
                false,
                |view: &mut Self, value| view.values.selected = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("meta", &self.meta, cx),
            playground::text("shortcut", &self.shortcut, cx),
        ];
        let is_changed =
            values != INITIAL || label != LABEL || meta != META || shortcut != SHORTCUT;
        let source = code(&values, &label, &meta, &shortcut);

        playground::frame(
            "pad-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |text, cx| text.set_value(LABEL, window, cx));
                view.meta
                    .update(cx, |text, cx| text.set_value(META, window, cx));
                view.shortcut
                    .update(cx, |text, cx| text.set_value(SHORTCUT, window, cx));
            },
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let values = Values {
            icon: None,
            ..INITIAL
        };

        let code = code(&values, "Go", "", "");

        assert_eq!(
            code,
            "use grid_gpui::{Group, GroupLayout, Pad};\n\nGroup::new(\"sounds\")\n    .label(\"Soundboard\")\n    .layout(GroupLayout::Grid)\n    .pads([\n        Pad::new(\"pad\", \"Go\"),\n    ])"
        );
    }

    #[test]
    fn progress_is_written_only_for_an_active_pad() {
        let values = Values {
            active: true,
            selected: true,
            ..INITIAL
        };

        let code = code(&values, LABEL, META, SHORTCUT);

        assert!(code.starts_with("use grid_gpui::{Group, GroupLayout, IconName, Pad};"));
        assert!(code.contains(".active(true)\n            .progress(40.0)"));
        assert!(code.contains(".shortcut(\"Q\")\n            .selected(true)"));
    }
}
