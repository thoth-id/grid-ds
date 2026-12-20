use super::code_block::CodeHead;
use super::field::Field;
use crate::shared::Fade;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, AppContext, Edges, ElementId, Entity, Focusable, FontWeight, HighlightStyle, Hsla,
    IntoElement, Pixels, RenderOnce, ShapedLine, SharedString, Subscription, TextRun, TextStyle,
    Window, div, prelude::*, px,
};
use gpui_base::input::{
    Editor, EditorLineNumberRenderer, InputEditorStyle, LineDecoration, LineDecorationProvider,
    TextDecoration, TextDecorationCollection,
};
use std::cell::Cell;
use std::ops::Range;
use std::rc::Rc;

/// The state of a [`CodeEditor`]: the text, the caret, the undo history. Make one with
/// [`CodeEditor::state`] and keep it in the view that owns the editor.
pub type CodeEditorState = gpui_base::input::EditorState;

type Highlighter = Rc<dyn Fn(&str) -> Vec<(Range<usize>, CodeTone)>>;

/// How a range of code reads. Grid colours text in neutral tones only.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum CodeTone {
    /// Comments: `ink-subtle`.
    Subtle,
    /// Strings: `ink-muted`.
    Muted,
    /// Section names: a heavier weight.
    Strong,
}

struct Options {
    disabled: bool,
    line_numbers: bool,
    locked: bool,
    max_rows: usize,
    min_rows: usize,
}

/// Keeps the Esc then Tab way out of the editor.
struct Escape {
    _subscriptions: [Subscription; 2],
}

/// The numbers of the gutter, with the number of the error row in `danger` and bold. The gap after
/// them holds the padding of the gutter, its 1px border and the padding of the code, because the editor has no padding between
/// the two.
struct Numbers {
    color: Hsla,
    danger: Hsla,
    digits: usize,
    error: Rc<Cell<Option<usize>>>,
}

impl EditorLineNumberRenderer for Numbers {
    fn measure_line_numbers(
        &self,
        digit_count: usize,
        body_style: &TextStyle,
        window: &Window,
    ) -> (Pixels, Pixels) {
        if digit_count == 0 {
            return (px(0.0), px(0.0));
        }

        (
            digits_width(self.digits, body_style, window),
            tokens::SPACE_3 + px(1.0) + tokens::SPACE_4,
        )
    }

    fn shape_line_number(
        &self,
        number: usize,
        _is_active: bool,
        body_style: &TextStyle,
        window: &Window,
        _cx: &App,
    ) -> ShapedLine {
        let label: SharedString = number.to_string().into();
        let failed = self.error.get() == Some(number - 1);
        let mut font = body_style.font();

        if failed {
            font.weight = FontWeight::SEMIBOLD;
        }

        let run = TextRun {
            len: label.len(),
            font,
            color: if failed { self.danger } else { self.color },
            background_color: None,
            underline: None,
            strikethrough: None,
        };

        window.text_system().shape_line(
            label,
            body_style.font_size.to_pixels(window.rem_size()),
            &[run],
            None,
        )
    }
}

fn digits_width(digits: usize, style: &TextStyle, window: &Window) -> Pixels {
    ().measure_line_numbers(digits, style, window).0
}

struct Applied {
    band: Rc<Cell<Option<usize>>>,
    highlighted: Option<SharedString>,
    options: Option<Options>,
    tones: Option<TextDecorationCollection>,
}

struct ErrorBand(Rc<Cell<Option<usize>>>);

impl LineDecorationProvider for ErrorBand {
    fn line_decorations(&self, rows: Range<usize>, cx: &App) -> Vec<LineDecoration> {
        match self.0.get() {
            Some(row) if rows.contains(&row) => {
                vec![LineDecoration::new(row).with_background(cx.theme().colors.danger_bg)]
            }
            _ => Vec::new(),
        }
    }
}

/// An editable field for code: a head with the file name and a Copy button, a gutter of line
/// numbers and a monospace text area. Tab indents, Shift+Tab outdents and Enter keeps the
/// indentation. It has no syntax colouring of its own: pass `highlight` to colour ranges in
/// neutral tones.
///
/// The text lives in a [`CodeEditorState`]. Read it with `state.read(cx).value()` and listen with
/// `cx.observe`.
#[derive(IntoElement)]
pub struct CodeEditor {
    id: ElementId,
    copy: bool,
    disabled: bool,
    error: Option<SharedString>,
    error_line: Option<usize>,
    highlight: Option<Highlighter>,
    hint: Option<SharedString>,
    label: Option<SharedString>,
    line_numbers: bool,
    locked: bool,
    max_rows: usize,
    min_rows: usize,
    state: Entity<CodeEditorState>,
    title: Option<SharedString>,
}

impl CodeEditor {
    pub fn new(id: impl Into<ElementId>, state: &Entity<CodeEditorState>) -> Self {
        Self {
            id: id.into(),
            copy: true,
            disabled: false,
            error: None,
            error_line: None,
            highlight: None,
            hint: None,
            label: None,
            line_numbers: true,
            locked: false,
            max_rows: 1_000,
            min_rows: 4,
            state: state.clone(),
            title: None,
        }
    }

    /// Makes the state of an editor that starts with `value`.
    pub fn state(
        value: impl Into<SharedString>,
        window: &mut Window,
        cx: &mut App,
    ) -> Entity<CodeEditorState> {
        let value = value.into();

        cx.new(|cx| {
            let mut state = CodeEditorState::new(window, cx).folding(false);

            state.set_indent_with_tab(true, cx);
            state.set_value(value, window, cx);

            state
        })
    }

    /// Sets the Copy button in the head. Default true.
    pub fn copy(mut self, copy: bool) -> Self {
        self.copy = copy;
        self
    }

    /// Greys the field and stops editing, copying and focus.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Shown under the field in `danger`, and the field gets a `danger` border.
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = Some(error.into());
        self
    }

    /// Tints the row with a `danger` band. Lines count from 1.
    pub fn error_line(mut self, line: usize) -> Self {
        self.error_line = Some(line);
        self
    }

    /// Colours ranges of the text, as byte offsets, in neutral tones. It runs again after each
    /// edit.
    pub fn highlight(
        mut self,
        highlight: impl Fn(&str) -> Vec<(Range<usize>, CodeTone)> + 'static,
    ) -> Self {
        self.highlight = Some(Rc::new(highlight));
        self
    }

    /// Help under the field, in `ink-muted`.
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    /// Sets the name of the field, above the head.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the gutter with the numbers. Default true.
    pub fn line_numbers(mut self, line_numbers: bool) -> Self {
        self.line_numbers = line_numbers;
        self
    }

    /// Readable and copyable, but not editable.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// Sets the most rows the field grows to before it scrolls. Default: no limit.
    pub fn max_rows(mut self, max_rows: usize) -> Self {
        self.max_rows = max_rows;
        self
    }

    /// The fewest rows the field shows. Default 4.
    pub fn min_rows(mut self, min_rows: usize) -> Self {
        self.min_rows = min_rows;
        self
    }

    /// Sets the file name in the head.
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

fn tone_style(tone: CodeTone, cx: &App) -> HighlightStyle {
    let colors = &cx.theme().colors;

    match tone {
        CodeTone::Subtle => HighlightStyle {
            color: Some(colors.ink_subtle),
            ..HighlightStyle::default()
        },
        CodeTone::Muted => HighlightStyle {
            color: Some(colors.ink_muted),
            ..HighlightStyle::default()
        },
        CodeTone::Strong => HighlightStyle {
            font_weight: Some(FontWeight::SEMIBOLD),
            ..HighlightStyle::default()
        },
    }
}

impl RenderOnce for CodeEditor {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = self.state.clone();

        window.use_keyed_state((self.id.clone(), "watch"), cx, |window, cx| {
            let view = window.current_view();

            window.observe(&state, cx, move |_, _, cx| cx.notify(view))
        });

        let applied = window.use_keyed_state((self.id.clone(), "applied"), cx, |_, cx| {
            let band = Rc::new(Cell::new(None));
            let provider = Rc::new(ErrorBand(band.clone()));

            state.update(cx, |state, cx| {
                state.create_line_decorations_collection(provider, cx);
            });

            // Colour the first frame too, not only the ones after the first change.
            let value = state.read(cx).value();
            let first = self.highlight.as_ref().map(|highlight| {
                highlight(&value)
                    .into_iter()
                    .map(|(range, tone)| TextDecoration::new(range, tone_style(tone, cx)))
                    .collect()
            });
            let highlighted = first.is_some().then_some(value);
            let tones = state.update(cx, |state, cx| {
                state.create_decorations_collection(first.unwrap_or_default(), cx)
            });

            Applied {
                band,
                highlighted,
                options: None,
                tones: Some(tones),
            }
        });
        window.use_keyed_state((self.id.clone(), "escape"), cx, |window, cx| {
            let seen = Rc::new(Cell::new(false));
            let focus = state.read(cx).focus_handle(cx);
            let blurred = seen.clone();
            let blur = window.on_focus_out(&focus, cx, move |_, _, _| blurred.set(false));
            let keys = cx.intercept_keystrokes(move |event, window, cx| {
                if !focus.is_focused(window) {
                    return;
                }

                let keystroke = &event.keystroke;
                let modifier_only = matches!(
                    keystroke.key.as_str(),
                    "shift" | "control" | "alt" | "platform" | "function"
                );
                let taken = keystroke.modifiers.control
                    || keystroke.modifiers.alt
                    || keystroke.modifiers.platform;

                match keystroke.key.as_str() {
                    "escape" => seen.set(true),
                    "tab" if seen.replace(false) && !taken => {
                        if keystroke.modifiers.shift {
                            window.focus_prev(cx);
                        } else {
                            window.focus_next(cx);
                        }

                        cx.stop_propagation();
                    }
                    _ if modifier_only => {}
                    _ => seen.set(false),
                }
            });

            Escape {
                _subscriptions: [blur, keys],
            }
        });
        let theme = cx.theme().clone();
        let colors = &theme.colors;
        let mono = theme.density.text_size() - px(1.0);
        let value = state.read(cx).value();
        let editable = !self.disabled && !self.locked;
        let options = Options {
            disabled: self.disabled,
            line_numbers: self.line_numbers,
            locked: self.locked,
            max_rows: self.max_rows.max(self.min_rows),
            min_rows: self.min_rows,
        };
        let band = self.error_line.and_then(|line| line.checked_sub(1));

        applied.update(cx, |applied, cx| {
            applied.band.set(band);

            let changed = applied.options.as_ref().is_none_or(|last| {
                (
                    last.disabled,
                    last.line_numbers,
                    last.locked,
                    last.max_rows,
                    last.min_rows,
                ) != (
                    options.disabled,
                    options.line_numbers,
                    options.locked,
                    options.max_rows,
                    options.min_rows,
                )
            });

            if changed {
                let (disabled, locked) = (options.disabled, options.locked);

                state.update(cx, |state, cx| {
                    state.set_editor_paddings(Edges {
                        top: tokens::SPACE_3,
                        right: px(0.0),
                        bottom: tokens::SPACE_3,
                        left: tokens::SPACE_4,
                    });
                    state.set_disabled(disabled, cx);
                    state.set_readonly(locked, cx);
                });
                applied.options = Some(options);
                cx.notify();
            }

            if let (Some(highlight), Some(tones)) = (&self.highlight, &applied.tones)
                && applied.highlighted.as_ref() != Some(&value)
            {
                let decorations = highlight(&value)
                    .into_iter()
                    .map(|(range, tone)| TextDecoration::new(range, tone_style(tone, cx)))
                    .collect();

                tones.set(decorations, cx);
                applied.highlighted = Some(value.clone());
            }
        });

        state.update(cx, |state, cx| {
            state.set_line_number(self.line_numbers, window, cx)
        });
        state.update(cx, |state, _| {
            state.set_editor_style(InputEditorStyle {
                foreground: if self.disabled {
                    colors.ink_subtle
                } else {
                    Hsla::default()
                },
                background: colors.surface,
                ..InputEditorStyle::default()
            });
        });

        let focused = state.focus_handle(cx).contains_focused(window, cx);
        let (look, border) = if self.error.is_some() {
            (1, colors.danger)
        } else if focused {
            (2, colors.focus)
        } else if !editable {
            (3, colors.line)
        } else {
            (0, colors.line_strong)
        };
        let fade = Fade::keyed((self.id.clone(), "fade"), look, window, cx);
        let lines = value.split('\n').count();
        let rows = theme.density.line_height()
            * lines.clamp(self.min_rows, self.max_rows.max(self.min_rows)) as f32
            + tokens::SPACE_3 * 2.0;
        let digits = lines.to_string().len();
        let divider = self.line_numbers.then(|| {
            let mut style = window.text_style();

            style.font_family = tokens::FONT_MONO.into();
            style.font_size = mono.into();

            tokens::SPACE_4 + digits_width(digits, &style, window) + tokens::SPACE_3
        });
        let has_head = self.title.is_some() || self.copy;
        let editor = fade
            .track(div().id((self.id.clone(), "box")))
            .flex()
            .flex_col()
            .border_1()
            .border_color(fade.color(if look == 0 {
                [border, colors.ink_muted, colors.ink_muted]
            } else {
                [border; 3]
            }))
            .bg(colors.surface)
            .when(has_head, |field| {
                field.child(
                    CodeHead::new((self.id.clone(), "head"), value)
                        .disabled(self.disabled)
                        .show_copy(self.copy)
                        .title(self.title),
                )
            })
            .child(
                div()
                    .relative()
                    .font_family(tokens::FONT_MONO)
                    .text_size(mono)
                    .line_height(theme.density.line_height())
                    .h(rows)
                    .child(Editor::new(&state).with_line_number_renderer(Numbers {
                        color: colors.ink_subtle,
                        danger: colors.danger,
                        digits,
                        error: applied.read(cx).band.clone(),
                    }))
                    .children(divider.map(|left| {
                        div()
                            .absolute()
                            .top_0()
                            .bottom_0()
                            .left(left)
                            .w(px(1.0))
                            .bg(colors.line)
                    })),
            );

        div()
            .id(self.id)
            .font_family(tokens::FONT_SANS)
            .text_size(theme.density.text_size())
            .child(
                Field::new()
                    .when(!self.disabled, |field| {
                        field.target(&state.focus_handle(cx))
                    })
                    .when_some(self.label, |field, label| field.label(label))
                    .when_some(self.hint, |field, hint| field.hint(hint))
                    .when_some(self.error, |field, error| field.error(error))
                    .child(editor),
            )
    }
}
