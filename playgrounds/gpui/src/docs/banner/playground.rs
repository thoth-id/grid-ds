use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{
    Banner, BannerContent, BannerTitle, BannerTone, Button, IconName, InputState, Size,
};

const TITLE: &str = "Scheduled maintenance.";
const CONTENT: &str = "The system will be down on Sunday.";

const TONES: &[(&str, BannerTone)] = &[
    ("neutral", BannerTone::Neutral),
    ("info", BannerTone::Info),
    ("warning", BannerTone::Warning),
    ("danger", BannerTone::Danger),
];
const ICONS: &[(&str, Option<IconName>)] = &[
    ("not set", None),
    ("campaign", Some(IconName::Campaign)),
    ("lock", Some(IconName::Lock)),
    ("schedule", Some(IconName::Schedule)),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    dismissible: bool,
    icon: Option<IconName>,
    title: bool,
    tone: BannerTone,
}

const INITIAL: Values = Values {
    actions: true,
    dismissible: false,
    icon: None,
    title: true,
    tone: BannerTone::Neutral,
};

struct Playground {
    content: Entity<InputState>,
    is_closed: bool,
    /// A closed banner stays closed under its id, so showing it again takes a new one.
    round: usize,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        is_closed: false,
        round: 0,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a banner with these values, without the ones that are the default.
fn code(values: &Values, content: &str) -> String {
    let mut names = vec!["Banner", "BannerContent"];
    let mut calls = String::new();

    if values.title {
        names.push("BannerTitle");
    }

    if values.tone != BannerTone::default() {
        names.push("BannerTone");
        calls.push_str(&format!("\n    .tone(BannerTone::{:?})", values.tone));
    }

    if values.actions {
        names.push("Button");
    }

    if let Some(icon) = values.icon {
        names.push("IconName");
        calls.push_str(&format!("\n    .icon(IconName::{icon:?})"));
    }

    if values.dismissible {
        calls.push_str("\n    .dismissible(true)");
    }

    if values.title {
        calls.push_str(&format!("\n    .child(BannerTitle::new({TITLE:?}))"));
    }

    calls.push_str(&format!("\n    .child(BannerContent::new({content:?}))"));

    if values.actions {
        names.push("Size");
        calls.push_str("\n    .actions(Button::new(\"details\", \"Details\").size(Size::Sm))");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nBanner::new(\"maintenance\"){calls}")
}

impl Playground {
    fn show_again(&mut self) {
        self.is_closed = false;
        self.round += 1;
    }
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let content: SharedString = self.content.read(cx).value();
        let view = cx.entity();
        let mut banner = Banner::new(("playground-banner", self.round))
            .dismissible(values.dismissible)
            .tone(values.tone)
            .on_close(move |_, cx| {
                view.update(cx, |view, cx| {
                    view.is_closed = true;
                    cx.notify();
                })
            })
            .when(values.title, |banner| {
                banner.child(BannerTitle::new(TITLE))
            })
            .child(BannerContent::new(content.clone()));

        if let Some(icon) = values.icon {
            banner = banner.icon(icon);
        }

        if values.actions {
            banner = banner.actions(Button::new("playground-details", "Details").size(Size::Sm));
        }

        let preview = if self.is_closed {
            div().child(
                Button::new("playground-again", "Show the banner again").on_click(cx.listener(
                    |view, _, _, cx| {
                        view.show_again();
                        cx.notify();
                    },
                )),
            )
        } else {
            div().w_full().child(banner)
        };
        let props = vec![
            playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
            playground::select(
                "icon",
                ICONS,
                values.icon,
                |view: &mut Self, value| view.values.icon = value,
                cx,
            ),
            playground::switch(
                "dismissible",
                values.dismissible,
                false,
                |view: &mut Self, value| view.values.dismissible = value,
                cx,
            ),
            playground::switch(
                "title",
                values.title,
                false,
                |view: &mut Self, value| view.values.title = value,
                cx,
            ),
            playground::switch(
                "actions",
                values.actions,
                false,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
        ];
        let text = vec![playground::text("content", &self.content, cx)];
        let is_changed = values != INITIAL || content != CONTENT || self.is_closed;

        playground::frame(
            "banner-playground",
            preview,
            props,
            text,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.show_again();
                view.content
                    .update(cx, |content, cx| content.set_value(CONTENT, window, cx));
            },
            code(&values, &content),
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
            actions: false,
            title: false,
            ..INITIAL
        };

        assert_eq!(
            code(&values, "Hi"),
            "use grid_gpui::{Banner, BannerContent};\n\nBanner::new(\"maintenance\")\n    .child(BannerContent::new(\"Hi\"))"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(
            &Values {
                dismissible: true,
                icon: Some(IconName::Lock),
                tone: BannerTone::Danger,
                ..INITIAL
            },
            CONTENT,
        );

        for part in [
            "BannerTone, Button, IconName, Size",
            ".tone(BannerTone::Danger)",
            ".icon(IconName::Lock)",
            ".dismissible(true)",
            ".actions(",
        ] {
            assert!(code.contains(part), "{part}");
        }
    }
}
