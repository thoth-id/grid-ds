use super::Size;
use super::code_block::{code_lines, expand_tabs};
use super::typography::Link;
use crate::density::Density;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Div, ElementId, FontWeight, ImageSource, IntoElement, ParentElement, Pixels,
    RenderOnce, SharedString, TextRun, Window, div, font, img, prelude::*, px,
};

enum Span {
    Text(SharedString),
    Strong(SharedString),
    Emphasis(SharedString),
    Code(SharedString),
    Link(SharedString, SharedString),
}

/// A line of text with some words in bold, italic, code or a link. It wraps at the width of the
/// `Prose` it is in. A plain `&str` or `String` is an inline that is only text.
#[derive(Default)]
pub struct Inline {
    spans: Vec<Span>,
}

impl Inline {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.spans.push(Span::Text(text.into()));
        self
    }

    pub fn strong(mut self, text: impl Into<SharedString>) -> Self {
        self.spans.push(Span::Strong(text.into()));
        self
    }

    pub fn emphasis(mut self, text: impl Into<SharedString>) -> Self {
        self.spans.push(Span::Emphasis(text.into()));
        self
    }

    /// Code in a line of text, with a border and a `surface` background. It does not wrap.
    pub fn code(mut self, text: impl Into<SharedString>) -> Self {
        self.spans.push(Span::Code(text.into()));
        self
    }

    /// A link that opens `href` in the browser. It does not wrap, so keep it short.
    pub fn link(mut self, text: impl Into<SharedString>, href: impl Into<SharedString>) -> Self {
        self.spans.push(Span::Link(text.into(), href.into()));
        self
    }
}

impl From<&str> for Inline {
    fn from(text: &str) -> Self {
        Self::new().text(text.to_string())
    }
}

impl From<String> for Inline {
    fn from(text: String) -> Self {
        Self::new().text(text)
    }
}

impl From<SharedString> for Inline {
    fn from(text: SharedString) -> Self {
        Self::new().text(text)
    }
}

/// One item of a list in a [`Prose`], with an optional list inside it.
pub struct ProseItem {
    inline: Inline,
    nested: Option<ProseList>,
}

impl ProseItem {
    pub fn new(inline: impl Into<Inline>) -> Self {
        Self {
            inline: inline.into(),
            nested: None,
        }
    }

    /// Sets a bulleted list under the text of the item.
    pub fn ul(mut self, items: impl IntoIterator<Item = impl Into<Self>>) -> Self {
        self.nested = Some(ProseList::new(false, items));
        self
    }

    /// Sets a numbered list under the text of the item.
    pub fn ol(mut self, items: impl IntoIterator<Item = impl Into<Self>>) -> Self {
        self.nested = Some(ProseList::new(true, items));
        self
    }
}

impl<T: Into<Inline>> From<T> for ProseItem {
    fn from(inline: T) -> Self {
        Self::new(inline)
    }
}

struct ProseList {
    ordered: bool,
    items: Vec<ProseItem>,
}

impl ProseList {
    fn new(ordered: bool, items: impl IntoIterator<Item = impl Into<ProseItem>>) -> Self {
        Self {
            ordered,
            items: items.into_iter().map(Into::into).collect(),
        }
    }
}

/// A table of text with a header row.
pub struct ProseTable {
    header: Vec<SharedString>,
    rows: Vec<Vec<Inline>>,
}

impl ProseTable {
    pub fn new(header: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        Self {
            header: header.into_iter().map(Into::into).collect(),
            rows: Vec::new(),
        }
    }

    pub fn row(mut self, cells: impl IntoIterator<Item = impl Into<Inline>>) -> Self {
        self.rows.push(cells.into_iter().map(Into::into).collect());
        self
    }
}

enum Block {
    Heading(u8, Inline),
    Paragraph(Inline),
    List(ProseList),
    Quote(Inline),
    Pre(SharedString),
    Table(ProseTable),
    Image(ImageSource, SharedString),
    Rule,
    Element(AnyElement),
}

/// Styles rich text that the app builds from its own parser, such as markdown or a CMS. Grid has no
/// parser: map each node to a method of `Prose`. The size is `Size::Sm` for chat bubbles and side
/// panels, `Size::Md` by default and `Size::Lg` for articles. The text size and the gap between
/// blocks follow the density.
///
/// Blocks keep the order they were added in, with a gap between them that doubles before a
/// heading. Any element added with `child`, such as a `CodeBlock`, keeps its own look and only gets
/// that gap.
#[derive(IntoElement)]
pub struct Prose {
    id: ElementId,
    blocks: Vec<Block>,
    size: Size,
}

impl Prose {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            blocks: Vec::new(),
            size: Size::Md,
        }
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    pub fn h1(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Heading(1, text.into()));
        self
    }

    pub fn h2(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Heading(2, text.into()));
        self
    }

    pub fn h3(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Heading(3, text.into()));
        self
    }

    pub fn h4(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Heading(4, text.into()));
        self
    }

    pub fn p(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Paragraph(text.into()));
        self
    }

    /// Sets a bulleted list. Each bullet changes with the depth: disc, circle, square.
    pub fn ul(mut self, items: impl IntoIterator<Item = impl Into<ProseItem>>) -> Self {
        self.blocks.push(Block::List(ProseList::new(false, items)));
        self
    }

    pub fn ol(mut self, items: impl IntoIterator<Item = impl Into<ProseItem>>) -> Self {
        self.blocks.push(Block::List(ProseList::new(true, items)));
        self
    }

    pub fn quote(mut self, text: impl Into<Inline>) -> Self {
        self.blocks.push(Block::Quote(text.into()));
        self
    }

    /// Several lines of code with no title and no Copy button. Use `CodeBlock` for those.
    pub fn pre(mut self, code: impl Into<SharedString>) -> Self {
        self.blocks.push(Block::Pre(code.into()));
        self
    }

    pub fn table(mut self, table: ProseTable) -> Self {
        self.blocks.push(Block::Table(table));
        self
    }

    /// Sets an image no wider than the column. `alt` names it for screen readers.
    pub fn image(mut self, source: impl Into<ImageSource>, alt: impl Into<SharedString>) -> Self {
        self.blocks.push(Block::Image(source.into(), alt.into()));
        self
    }

    pub fn rule(mut self) -> Self {
        self.blocks.push(Block::Rule);
        self
    }
}

impl ParentElement for Prose {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.blocks.extend(elements.into_iter().map(Block::Element));
    }
}

/// The text size, line height and gap between blocks of one size and density.
struct Metrics {
    font: Pixels,
    line: Pixels,
    gap: Pixels,
}

fn metrics(size: Size, density: Density) -> Metrics {
    let (font, line) = (density.text_size(), density.line_height());
    let gap = match (density, size) {
        (Density::Compact, Size::Lg) => tokens::SPACE_3,
        (Density::Compact, _) => tokens::SPACE_2,
        (Density::Default, Size::Sm) => tokens::SPACE_2,
        (Density::Default, Size::Md) => tokens::SPACE_3,
        (Density::Default, Size::Lg) => tokens::SPACE_4,
        (Density::Comfortable, Size::Sm) => tokens::SPACE_3,
        (Density::Comfortable, Size::Md) => tokens::SPACE_4,
        (Density::Comfortable, Size::Lg) => tokens::SPACE_6,
    };

    match size {
        Size::Sm => Metrics {
            font: font - px(1.0),
            line: line - px(2.0),
            gap,
        },
        Size::Md => Metrics { font, line, gap },
        Size::Lg => Metrics {
            font: font + px(2.0),
            line: line + px(4.0),
            gap,
        },
    }
}

/// Returns the font size and line height of a heading. A level without a size of its own, from the
/// CSS table, reads like the body text.
fn heading(level: u8, size: Size, body: &Metrics) -> (Pixels, Pixels) {
    let table: &[(f32, f32)] = match size {
        Size::Sm => &[(20.0, 28.0), (16.0, 24.0)],
        Size::Md => &[(28.0, 34.0), (20.0, 28.0), (16.0, 24.0)],
        Size::Lg => &[(32.0, 38.0), (24.0, 32.0), (20.0, 28.0), (16.0, 24.0)],
    };

    match table.get(usize::from(level - 1)) {
        Some(&(font, line)) => (px(font), px(line)),
        None => (body.font, body.line),
    }
}

fn spans(
    id: &ElementId,
    inline: Inline,
    metrics: &Metrics,
    color: gpui::Hsla,
    cx: &App,
) -> impl IntoElement + use<> {
    let colors = cx.theme().colors.clone();
    let mut parts: Vec<AnyElement> = Vec::new();

    for (index, span) in inline.spans.into_iter().enumerate() {
        match span {
            Span::Text(text) => parts.extend(words(&text, None, false)),
            Span::Strong(text) => parts.extend(words(&text, Some(FontWeight::SEMIBOLD), false)),
            Span::Emphasis(text) => parts.extend(words(&text, None, true)),
            Span::Code(text) => parts.push(
                div()
                    .flex_none()
                    .px(px(4.0))
                    .py(px(1.0))
                    .border_1()
                    .border_color(colors.line)
                    .bg(colors.surface)
                    .font_family(tokens::FONT_MONO)
                    .text_size(metrics.font - px(1.0))
                    .line_height(metrics.font - px(1.0))
                    .child(text)
                    .into_any_element(),
            ),
            Span::Link(text, href) => parts.push(
                Link::new((id.clone(), format!("link-{index}")), text)
                    .href(href)
                    .into_any_element(),
            ),
        }
    }

    div()
        .flex()
        .flex_wrap()
        .items_center()
        .text_color(color)
        .children(parts)
}

/// Splits text into words that keep their trailing space, so each can wrap alone.
/// The width of the text on one line, as the browser's max-content width.
fn text_width(window: &Window, text: &str, weight: FontWeight, mono: bool, size: Pixels) -> Pixels {
    let mut face = font(if mono {
        tokens::FONT_MONO
    } else {
        tokens::FONT_SANS
    });

    face.weight = weight;

    let run = TextRun {
        len: text.len(),
        font: face,
        color: gpui::black(),
        background_color: None,
        underline: None,
        strikethrough: None,
    };

    window
        .text_system()
        .shape_line(text.to_string().into(), size, &[run], None)
        .width
}

fn inline_width(window: &Window, inline: &Inline, metrics: &Metrics) -> Pixels {
    let size = metrics.font;

    inline
        .spans
        .iter()
        .map(|span| match span {
            Span::Text(text) | Span::Emphasis(text) | Span::Link(text, _) => {
                text_width(window, text, FontWeight::NORMAL, false, size)
            }
            Span::Strong(text) => text_width(window, text, FontWeight::SEMIBOLD, false, size),
            Span::Code(text) => {
                text_width(window, text, FontWeight::NORMAL, true, size - px(1.0)) + px(10.0)
            }
        })
        .fold(px(0.0), |total, width| total + width)
}

/// Splits text into words that keep their trailing space, so each can wrap alone.
fn words(text: &str, weight: Option<FontWeight>, italic: bool) -> Vec<AnyElement> {
    text.split_inclusive(' ')
        .map(|word| {
            div()
                .flex_none()
                .whitespace_nowrap()
                .when_some(weight, |word, weight| word.font_weight(weight))
                .when(italic, |word| word.italic())
                .child(word.to_string())
                .into_any_element()
        })
        .collect()
}

/// Returns the bullet of an unordered list: disc, circle, square, sized like the browser's.
fn bullet(depth: usize, metrics: &Metrics, colors: &tokens::Colors) -> AnyElement {
    let side = (metrics.font * 0.35).round();

    div()
        .flex()
        .items_center()
        .justify_end()
        .h(metrics.line)
        .child(
            div()
                .size(side)
                .border_1()
                .border_color(colors.ink)
                .when(depth != 1, |dot| dot.bg(colors.ink))
                .when(depth < 2, |dot| dot.rounded_full()),
        )
        .into_any_element()
}

fn list(id: &ElementId, list: ProseList, depth: usize, metrics: &Metrics, cx: &App) -> Div {
    let colors = cx.theme().colors.clone();
    let ordered = list.ordered;

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_1)
        .pl(tokens::SPACE_6)
        .children(list.items.into_iter().enumerate().map(|(index, item)| {
            let marker = if ordered {
                div().child(format!("{}.", index + 1)).into_any_element()
            } else {
                bullet(depth, metrics, &colors)
            };
            let item_id: ElementId = (id.clone(), format!("item-{depth}-{index}")).into();

            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_1)
                .child(
                    div()
                        .relative()
                        .child(
                            div()
                                .absolute()
                                .left(-tokens::SPACE_6)
                                .w(tokens::SPACE_6)
                                // Where the browser puts `decimal` and `disc` markers before the text.
                                .pr(px(if ordered { 3.0 } else { 7.5 }))
                                .text_right()
                                .child(marker),
                        )
                        .child(spans(&item_id, item.inline, metrics, colors.ink, cx)),
                )
                .children(
                    item.nested
                        .map(|nested| self::list(&item_id, nested, depth + 1, metrics, cx)),
                )
        }))
}

impl RenderOnce for Prose {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let (colors, density) = (theme.colors.clone(), theme.density);
        let metrics = metrics(self.size, density);
        let mono = metrics.font - px(1.0);
        let mut previous_exists = false;
        let mut children = Vec::new();

        for (index, block) in self.blocks.into_iter().enumerate() {
            let id: ElementId = (self.id.clone(), format!("block-{index}")).into();
            let is_heading = matches!(block, Block::Heading(..));
            let element = match block {
                Block::Heading(level, text) => {
                    let (font, line) = heading(level, self.size, &metrics);

                    div()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_size(font)
                        .line_height(line)
                        .child(spans(&id, text, &metrics, colors.ink, cx))
                        .into_any_element()
                }
                Block::Paragraph(text) => {
                    spans(&id, text, &metrics, colors.ink, cx).into_any_element()
                }
                Block::List(items) => list(&id, items, 0, &metrics, cx).into_any_element(),
                Block::Quote(text) => div()
                    .pl(tokens::SPACE_4)
                    .border_l_2()
                    .border_color(colors.line_strong)
                    .child(spans(&id, text, &metrics, colors.ink_muted, cx))
                    .into_any_element(),
                Block::Pre(code) => div()
                    .id(id.clone())
                    .overflow_x_scroll()
                    .px(tokens::SPACE_4)
                    .py(tokens::SPACE_3)
                    .border_1()
                    .border_color(colors.line)
                    .bg(colors.surface)
                    .font_family(tokens::FONT_MONO)
                    .text_size(mono)
                    .line_height(metrics.line)
                    .child(
                        div().flex().flex_col().children(
                            code_lines(&code)
                                .into_iter()
                                .map(|line| {
                                    div()
                                        .flex_none()
                                        .whitespace_nowrap()
                                        .child(expand_tabs(line))
                                })
                                .collect::<Vec<_>>(),
                        ),
                    )
                    .into_any_element(),
                Block::Table(table) => {
                    let columns = table.header.len();
                    let mut widths = vec![px(0.0); columns];

                    for (column, text) in table.header.iter().enumerate() {
                        widths[column] =
                            text_width(window, text, FontWeight::SEMIBOLD, false, metrics.font);
                    }

                    for cells in &table.rows {
                        for (column, inline) in cells.iter().enumerate().take(columns) {
                            widths[column] =
                                widths[column].max(inline_width(window, inline, &metrics));
                        }
                    }

                    // Like an auto table layout: each column starts at its content width and the
                    // spare width is shared in proportion to it.
                    let padding = tokens::SPACE_3 * 2.0 + px(1.0);
                    let widths: Vec<Pixels> = widths
                        .into_iter()
                        .map(|width| width.ceil() + padding)
                        .collect();
                    let cell = |content: AnyElement, column: usize, last: bool, header: bool| {
                        let mut cell = div().flex_shrink(1.0).flex_basis(widths[column]).min_w_0();

                        cell.style().flex_grow = Some(f32::from(widths[column]));
                        cell.px(tokens::SPACE_3)
                            .py(tokens::SPACE_2)
                            .when(!last, |cell| cell.border_r_1().border_color(colors.line))
                            .when(header, |cell| {
                                cell.bg(colors.surface).font_weight(FontWeight::SEMIBOLD)
                            })
                            .child(content)
                    };
                    let row = |cells: Vec<AnyElement>, header: bool, last: bool| {
                        div()
                            .flex()
                            .when(!last, |row| row.border_b_1().border_color(colors.line))
                            .children(cells.into_iter().enumerate().map(|(column, content)| {
                                cell(content, column, column + 1 == columns, header)
                            }))
                    };
                    let rows = table.rows.len();

                    div()
                        .flex()
                        .flex_col()
                        .border_1()
                        .border_color(colors.line)
                        .child(row(
                            table
                                .header
                                .into_iter()
                                .map(|text| text.into_any_element())
                                .collect(),
                            true,
                            rows == 0,
                        ))
                        .children(table.rows.into_iter().enumerate().map(|(index, cells)| {
                            row(
                                cells
                                    .into_iter()
                                    .enumerate()
                                    .map(|(column, inline)| {
                                        spans(
                                            &(id.clone(), format!("cell-{index}-{column}")).into(),
                                            inline,
                                            &metrics,
                                            colors.ink,
                                            cx,
                                        )
                                        .into_any_element()
                                    })
                                    .collect(),
                                false,
                                index + 1 == rows,
                            )
                        }))
                        .into_any_element()
                }
                Block::Image(source, alt) => div()
                    .child(img(source).max_w_full().aria_label(alt))
                    .into_any_element(),
                Block::Rule => div().h(px(1.0)).bg(colors.line).into_any_element(),
                Block::Element(element) => element,
            };
            let gap = match (previous_exists, is_heading) {
                (false, _) => px(0.0),
                (true, true) => metrics.gap * 2.0,
                (true, false) => metrics.gap,
            };

            previous_exists = true;
            children.push(div().mt(gap).child(element));
        }

        div()
            .id(self.id)
            .flex()
            .flex_col()
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(metrics.font)
            .line_height(metrics.line)
            .children(children)
    }
}
