use super::Size;
use super::button::{Button, ButtonVariant};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, scrollbar};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ClipboardItem, ElementId, IntoElement, Pixels, Point, RenderOnce, Role, ScrollHandle,
    SharedString, Task, Window, div, point, prelude::*, px,
};
use gpui_base::ScrollbarAxis;
use std::time::Duration;

const COPIED_FOR: Duration = Duration::from_millis(1500);

/// How far the arrow keys scroll the code.
const ARROW_STEP: Pixels = px(40.0);

/// The width of a character of IBM Plex Mono, as a fraction of its size.
pub(super) const MONO_ADVANCE: f32 = 0.6;

struct Copied {
    is_copied: bool,
    timer: Option<Task<()>>,
}

/// The head of a block of code: the file name on the left and the Copy button on the right. The
/// button shows "Copied" for 1.5 seconds after the text went to the clipboard.
#[derive(IntoElement)]
pub(crate) struct CodeHead {
    id: ElementId,
    disabled: bool,
    show_copy: bool,
    text: SharedString,
    title: Option<SharedString>,
}

impl CodeHead {
    /// `text` is what the button copies.
    pub fn new(id: impl Into<ElementId>, text: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            show_copy: true,
            text: text.into(),
            title: None,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn show_copy(mut self, show_copy: bool) -> Self {
        self.show_copy = show_copy;
        self
    }

    pub fn title(mut self, title: Option<SharedString>) -> Self {
        self.title = title;
        self
    }
}

impl RenderOnce for CodeHead {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let copied = window.use_keyed_state((self.id.clone(), "copied"), cx, |_, _| Copied {
            is_copied: false,
            timer: None,
        });
        let is_copied = copied.read(cx).is_copied;
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let label = if is_copied {
            cx.text(Text::ExtrasCodeCopied)
        } else {
            cx.text(Text::ExtrasCodeCopy)
        };
        let text = self.text;
        let button = Button::new((self.id.clone(), "copy"), label)
            .icon(if is_copied {
                IconName::Check
            } else {
                IconName::ContentCopy
            })
            .size(Size::Sm)
            .variant(ButtonVariant::Ghost)
            .disabled(self.disabled)
            .on_click(move |_, window, cx| {
                cx.write_to_clipboard(ClipboardItem::new_string(text.to_string()));

                let timer = window.spawn(cx, {
                    let copied = copied.clone();

                    async move |cx| {
                        cx.background_executor().timer(COPIED_FOR).await;
                        cx.update(|_, cx| {
                            copied.update(cx, |copied, cx| {
                                copied.is_copied = false;
                                cx.notify();
                            })
                        })
                        .ok();
                    }
                });

                copied.update(cx, |copied, cx| {
                    copied.is_copied = true;
                    copied.timer = Some(timer);
                    cx.notify();
                });
            });

        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_3)
            .py(tokens::SPACE_1)
            .pr(tokens::SPACE_1)
            .pl(tokens::SPACE_4)
            .border_b_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .child(
                div()
                    .min_w_0()
                    .truncate()
                    .text_color(colors.ink_muted)
                    .font_family(tokens::FONT_MONO)
                    .text_size(density.text_size() - px(1.0))
                    .line_height(density.line_height())
                    .children(self.title),
            )
            .children(self.show_copy.then_some(button))
    }
}

/// Code to read, with an optional file name, line numbers and a Copy button. It has no syntax
/// colouring. Long lines scroll sideways, or wrap with `wrap`. The code is a tab stop: the arrow
/// keys, Page Up, Page Down, Home and End scroll it.
#[derive(IntoElement)]
pub struct CodeBlock {
    id: ElementId,
    code: SharedString,
    copy: bool,
    line_numbers: bool,
    max_height: Option<Pixels>,
    title: Option<SharedString>,
    wrap: bool,
}

impl CodeBlock {
    pub fn new(id: impl Into<ElementId>, code: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            code: code.into(),
            copy: true,
            line_numbers: false,
            max_height: None,
            title: None,
            wrap: false,
        }
    }

    /// Sets the Copy button in the head. Default true. It copies the whole code, without line
    /// numbers.
    pub fn copy(mut self, copy: bool) -> Self {
        self.copy = copy;
        self
    }

    /// Numbers the lines. A wrapped line keeps one number.
    pub fn line_numbers(mut self, line_numbers: bool) -> Self {
        self.line_numbers = line_numbers;
        self
    }

    /// Sets the height past which the code scrolls vertically.
    pub fn max_height(mut self, max_height: Pixels) -> Self {
        self.max_height = Some(max_height);
        self
    }

    /// Sets the file name in the head. It also names the code for screen readers.
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    /// Wraps long lines instead of scrolling sideways. Default false.
    pub fn wrap(mut self, wrap: bool) -> Self {
        self.wrap = wrap;
        self
    }
}

/// Returns the lines of the code, with LF or CRLF breaks. One trailing line break does not make an
/// empty line.
pub(crate) fn code_lines(code: &str) -> Vec<&str> {
    code.strip_suffix('\n')
        .unwrap_or(code)
        .split('\n')
        .map(|line| line.strip_suffix('\r').unwrap_or(line))
        .collect()
}

/// A tab is drawn as two spaces, which the font has no glyph to align.
pub(crate) fn expand_tabs(line: &str) -> SharedString {
    if line.is_empty() {
        " ".into()
    } else {
        line.replace('\t', "  ").into()
    }
}

/// Scrolls `scroll` for a key of the keyboard, and says whether the key was one of them.
pub(crate) fn scroll_by_key(scroll: &ScrollHandle, key: &str) -> bool {
    let viewport = scroll.bounds().size;
    let offset = scroll.offset();
    let max = scroll.max_offset();
    let to = |x: Pixels, y: Pixels| {
        scroll.set_offset(point(x.clamp(-max.x, px(0.0)), y.clamp(-max.y, px(0.0))))
    };
    let step = |delta: Point<Pixels>| to(offset.x + delta.x, offset.y + delta.y);

    match key {
        "up" => step(point(px(0.0), ARROW_STEP)),
        "down" => step(point(px(0.0), -ARROW_STEP)),
        "left" => step(point(ARROW_STEP, px(0.0))),
        "right" => step(point(-ARROW_STEP, px(0.0))),
        "pageup" => step(point(px(0.0), viewport.height)),
        "pagedown" => step(point(px(0.0), -viewport.height)),
        "home" => to(px(0.0), px(0.0)),
        "end" => to(offset.x, -max.y),
        _ => return false,
    }

    true
}

impl RenderOnce for CodeBlock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let name = self
            .title
            .clone()
            .unwrap_or_else(|| cx.text(Text::ExtrasCodeLabel));
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let mono = density.text_size() - px(1.0);
        let lines = code_lines(&self.code);
        let digits = lines.len().to_string().len();
        let number_width = mono * (MONO_ADVANCE * digits as f32);
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let has_head = self.title.is_some() || self.copy;
        let bars = (
            scrollbar(&scroll, ScrollbarAxis::Vertical, cx),
            scrollbar(&scroll, ScrollbarAxis::Horizontal, cx),
        );

        let rows: Vec<_> = lines
            .iter()
            .enumerate()
            .map(|(index, line)| {
                div()
                    .flex()
                    .when(!self.wrap, |row| row.flex_none().whitespace_nowrap())
                    .when(self.wrap, |row| row.w_full())
                    .children(self.line_numbers.then(|| {
                        div()
                            .flex_none()
                            .w(number_width)
                            .mr(tokens::SPACE_4)
                            .text_right()
                            .text_color(colors.ink_subtle)
                            .child((index + 1).to_string())
                    }))
                    .child(
                        div()
                            .when(self.wrap, |text| text.flex_1().min_w_0())
                            .child(expand_tabs(line)),
                    )
            })
            .collect();

        let key_scroll = scroll.clone();
        let key_focus = focus.clone();

        div()
            .id(self.id.clone())
            .flex()
            .flex_col()
            .border_1()
            .border_color(colors.line)
            .bg(colors.surface)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .when(has_head, |block| {
                block.child(
                    CodeHead::new((self.id.clone(), "head"), self.code.clone())
                        .show_copy(self.copy)
                        .title(self.title.clone()),
                )
            })
            .child(
                div()
                    .relative()
                    .when_some(self.max_height, |body, height| body.max_h(height))
                    .child(
                        div()
                            .id((self.id, "scroll"))
                            .role(Role::Region)
                            .aria_label(name)
                            .relative()
                            .when_some(self.max_height, |body, height| body.max_h(height))
                            .overflow_scroll()
                            .track_scroll(&scroll)
                            .track_focus(&key_focus.tab_stop(true))
                            .on_key_down(move |event, _, cx| {
                                if scroll_by_key(&key_scroll, event.keystroke.key.as_str()) {
                                    cx.stop_propagation();
                                }
                            })
                            .child(
                                div()
                                    .flex()
                                    .flex_col()
                                    .min_w_full()
                                    .px(tokens::SPACE_4)
                                    .py(tokens::SPACE_3)
                                    .font_family(tokens::FONT_MONO)
                                    .text_size(mono)
                                    .line_height(density.line_height())
                                    .children(rows),
                            ),
                    )
                    .child(bars.0)
                    .child(bars.1)
                    .when(shows_focus, |body| body.child(focus_ring(px(-1.0), cx))),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::{code_lines, expand_tabs};

    #[test]
    fn one_trailing_line_break_is_not_a_line() {
        assert_eq!(code_lines("a\nb\n"), ["a", "b"]);
        assert_eq!(code_lines("a\n\n"), ["a", ""]);
        assert_eq!(code_lines(""), [""]);
    }

    #[test]
    fn crlf_breaks_leave_no_carriage_return_in_the_lines() {
        assert_eq!(code_lines("a\r\nb\r\n"), ["a", "b"]);
        assert_eq!(code_lines("a\r\n\r\nb"), ["a", "", "b"]);
    }

    #[test]
    fn empty_lines_keep_their_height_and_tabs_become_two_spaces() {
        assert_eq!(expand_tabs("").as_ref(), " ");
        assert_eq!(expand_tabs("\tx").as_ref(), "  x");
    }
}
