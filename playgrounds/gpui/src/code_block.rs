//! The code under a preview, folded when it is long.

use crate::density::dense;
use gpui::{
    AnyElement, App, ClipboardItem, ElementId, IntoElement, RenderOnce, SharedString, Task, Window,
    div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Button, ButtonVariant, CodeBlock, Density, IconName, SegmentedControl,
    SegmentedControlItem, Size, tokens,
};
use std::time::Duration;

const LONG_CODE: usize = 12;
/// Ten whole lines and the padding above them.
const FOLDED_HEIGHT: f32 = 212.0;
const COPIED_FOR: Duration = Duration::from_millis(1500);

#[derive(Clone, Copy, PartialEq)]
pub enum Language {
    Rust,
    Tsx,
}

/// Chooses the package that the page shows.
pub fn language_control(
    id: String,
    language: Language,
    on_change: impl Fn(Language, &mut Window, &mut App) + 'static,
) -> impl IntoElement {
    SegmentedControl::new(SharedString::from(id))
        .label("Package")
        .items([
            SegmentedControlItem::new("rust", "GPUI"),
            SegmentedControlItem::new("tsx", "React"),
        ])
        .value(match language {
            Language::Rust => "rust",
            Language::Tsx => "tsx",
        })
        .on_value_change(move |value, window, cx| {
            let language = if value == "tsx" {
                Language::Tsx
            } else {
                Language::Rust
            };

            on_change(language, window, cx)
        })
}

/// Code with a Copy button, and "Show all N lines" when it is long. The head says GPUI, or holds the
/// control given to `languages`.
#[derive(IntoElement)]
pub struct Code {
    id: SharedString,
    languages: Option<AnyElement>,
    source: SharedString,
}

impl Code {
    pub fn new(id: impl Into<SharedString>, source: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            languages: None,
            source: source.into(),
        }
    }

    pub fn languages(mut self, languages: impl IntoElement) -> Self {
        self.languages = Some(languages.into_any_element());
        self
    }
}

impl RenderOnce for Code {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let id = ElementId::from(self.id);
        let open = window.use_keyed_state((id.clone(), "open"), cx, |_, _| false);
        let is_open = *open.read(cx);
        let lines = self.source.trim_end().lines().count();
        let is_long = lines > LONG_CODE;
        let line = cx.theme().colors.line;
        let head = self
            .languages
            .map(|languages| language_head(id.clone(), languages, self.source.clone(), window, cx));
        let block = CodeBlock::new(id.clone(), self.source);
        let block = if head.is_some() {
            block.copy(false)
        } else {
            block.title("GPUI")
        };
        let block = if is_long && !is_open {
            block.max_height(px(FOLDED_HEIGHT))
        } else {
            block
        };
        let label = if is_open {
            "Show less".to_string()
        } else {
            format!("Show all {lines} lines")
        };

        div()
            .flex()
            .flex_col()
            .children(head)
            .child(block)
            .when(is_long, |code| {
                code.child(
                    div().border_1().border_t_0().border_color(line).child(
                        Button::new((id, "more"), label)
                            .variant(ButtonVariant::Ghost)
                            .size(Size::Sm)
                            .block(true)
                            .on_click(move |_, _, cx| {
                                open.update(cx, |open, cx| {
                                    *open = !*open;
                                    cx.notify();
                                })
                            }),
                    ),
                )
            })
    }
}

fn language_head(
    id: ElementId,
    languages: AnyElement,
    source: SharedString,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement + use<> {
    let copy = copy_button(
        (id, "copy-example").into(),
        "Copy",
        ButtonVariant::Ghost,
        move || source.to_string(),
        window,
        cx,
    );

    dense(
        Density::Compact,
        div()
            .flex()
            .items_center()
            .justify_between()
            .p(tokens::SPACE_2)
            .border_1()
            .border_b_0()
            .border_color(cx.theme().colors.line)
            .child(languages)
            .child(copy),
    )
}

/// A button that copies the text of `source` and says "Copied" for a moment.
pub fn copy_button(
    id: ElementId,
    label: &'static str,
    variant: ButtonVariant,
    source: impl Fn() -> String + 'static,
    window: &mut Window,
    cx: &mut App,
) -> Button {
    // Holds the timer while the button says "Copied".
    let copied = window.use_keyed_state((id.clone(), "copied"), cx, |_, _| None::<Task<()>>);
    let is_copied = copied.read(cx).is_some();
    let (label, icon) = if is_copied {
        ("Copied", IconName::Check)
    } else {
        (label, IconName::ContentCopy)
    };

    Button::new(id, label)
        .icon(icon)
        .size(Size::Sm)
        .variant(variant)
        .on_click(move |_, _, cx| {
            cx.write_to_clipboard(ClipboardItem::new_string(source()));
            copied.update(cx, |timer, cx| {
                *timer = Some(cx.spawn(async move |copied, cx| {
                    cx.background_executor().timer(COPIED_FOR).await;
                    copied
                        .update(cx, |timer, cx| {
                            *timer = None;
                            cx.notify();
                        })
                        .ok();
                }));
                cx.notify();
            });
        })
}
