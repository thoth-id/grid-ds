//! The page of a component: its sections in one scroll, with "On this page" beside them.

use crate::catalog::{Entry, Support};
use crate::code_block::{Code, Language, copy_button, language_control};
use crate::density::dense;
use crate::docs::{self, Doc, Example};
use crate::markdown;
use crate::react_api;
use crate::reference;
use crate::shell::Gallery;
use crate::{OVERVIEW, page};
use gpui::{
    AnyElement, AnyView, App, Context, Div, ElementId, FontWeight, IntoElement, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Badge, Button, ButtonVariant, CodeBlock, Density, EmptyState,
    EmptyStateDescription, EmptyStateTitle, IconName, Link, SidebarItem, StyledExt, Tone, tokens,
};

const COLUMN_WIDTH: f32 = 860.0;
const TOC_WIDTH: f32 = 184.0;
const SOURCE: &str = "https://github.com/thoth-id/grid-ds/tree/main/packages/gpui/src/components";
/// How far under the top of the page a section starts to count as the one in view.
const IN_VIEW: f32 = 96.0;
/// Sets the title of an example apart from the sections in "On this page".
const TOC_INDENT: &str = "\u{a0}\u{a0}\u{a0}\u{a0}";

/// A block of the page. With a title, "On this page" lists it.
struct Part {
    content: AnyElement,
    gap: gpui::Pixels,
    is_sub: bool,
    title: Option<&'static str>,
}

impl Part {
    fn new(content: impl IntoElement, gap: gpui::Pixels) -> Self {
        Self {
            content: content.into_any_element(),
            gap,
            is_sub: false,
            title: None,
        }
    }

    fn titled(mut self, title: &'static str) -> Self {
        self.title = Some(title);
        self
    }

    fn sub(mut self, title: &'static str) -> Self {
        self.is_sub = true;
        self.title = Some(title);
        self
    }
}

impl Gallery {
    pub fn component_page(&mut self, window: &mut Window, cx: &mut Context<Self>) -> Div {
        let (_, entry) = self.all[self.current];
        let doc = entry.page.and_then(docs::find);
        let mut parts = vec![Part::new(self.header(entry, doc, window, cx), tokens::SPACE_8)];

        match doc {
            Some(doc) => self.full_page(doc, &mut parts, window, cx),
            None => self.plain_page(entry, &mut parts, window, cx),
        }

        parts.push(Part::new(self.pager(cx), tokens::SPACE_12));

        let toc: Vec<_> = parts
            .iter()
            .enumerate()
            .filter_map(|(index, part)| Some((part.title?, index, part.is_sub)))
            .collect();
        self.anchors = toc.iter().map(|&(title, index, _)| (title, index)).collect();

        let has_toc = !toc.is_empty();
        let last = parts.len() - 1;
        let sections = parts.into_iter().enumerate().map(|(index, part)| {
            div()
                .flex()
                .flex_none()
                .justify_center()
                .w_full()
                .px(tokens::SPACE_6)
                .pt(part.gap)
                .when(index == last, |row| row.pb(tokens::SPACE_16))
                .when(has_toc, |row| {
                    row.pr(px(TOC_WIDTH) + tokens::SPACE_12 + tokens::SPACE_6)
                })
                .child(div().w_full().max_w(px(COLUMN_WIDTH)).child(part.content))
        });
        let scroll = div()
            .id("page")
            .size_full()
            .flex()
            .flex_col()
            .overflow_y_scroll()
            .track_scroll(&self.scroll)
            .children(sections);

        div()
            .relative()
            .size_full()
            .child(scroll)
            .when(has_toc, |page| page.child(self.table_of_contents(&toc, cx)))
    }

    /// Returns the last section whose top is in the upper part of the page, as an index into
    /// `toc`. At the end of the page it is the last one.
    fn section_in_view(&self, toc: &[(&'static str, usize, bool)]) -> usize {
        let offset = self.scroll.offset().y;
        let max = self.scroll.max_offset().y;
        let limit = self.scroll.bounds().top() + px(IN_VIEW);

        if offset < px(0.0) && offset <= -max + px(2.0) {
            return toc.len() - 1;
        }

        toc.iter()
            .rposition(|&(_, child, _)| {
                self.scroll
                    .bounds_for_item(child)
                    .is_some_and(|bounds| bounds.top() + offset <= limit)
            })
            .unwrap_or(0)
    }

    fn table_of_contents(
        &self,
        toc: &[(&'static str, usize, bool)],
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let active = self.section_in_view(toc);
        let rows = toc
            .iter()
            .enumerate()
            .map(|(index, &(title, child, is_sub))| {
                let indent = if is_sub { TOC_INDENT } else { "" };

                SidebarItem::new(("toc", index), format!("{indent}{title}"))
                    .active(index == active)
                    .on_click(cx.listener(move |gallery, _, _, cx| {
                        gallery.scroll.scroll_to_top_of_item(child);
                        cx.notify();
                    }))
            })
            .collect::<Vec<_>>();

        div()
            .id("toc")
            .absolute()
            .top(tokens::SPACE_8)
            .bottom_0()
            .right(tokens::SPACE_6)
            .w(px(TOC_WIDTH))
            .flex()
            .flex_col()
            .overflow_y_scroll()
            .child(
                div()
                    .flex_none()
                    .px(tokens::SPACE_2)
                    .pb(tokens::SPACE_2)
                    .font_weight(FontWeight::SEMIBOLD)
                    .child("On this page"),
            )
            .children(rows)
    }

    fn header(
        &self,
        entry: &'static Entry,
        doc: Option<&'static Doc>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let colors = cx.theme().colors.clone();
        let sides = [
            ("React", entry.react, entry.react_note),
            ("GPUI", entry.gpui, entry.gpui_note),
        ];
        let limited = sides
            .into_iter()
            .filter(|(_, support, _)| *support != Support::Full);
        let badges = limited.clone().map(|(side, support, _)| match support {
            Support::Partial => Badge::new(format!("{side}: partial")).tone(Tone::Warning),
            _ => Badge::new(format!("{side}: missing")),
        });
        let notes = limited.clone().filter(|(_, _, note)| !note.is_empty()).map(
            |(side, _, note)| {
                div()
                    .text_style(tokens::TEXT_CAPTION)
                    .text_color(colors.ink_muted)
                    .child(format!("{side}: {note}"))
            },
        );
        let copy = doc.map(|doc| {
            copy_button(
                ElementId::from(SharedString::from(format!("{}-copy-page", doc.name))),
                "Copy page",
                ButtonVariant::Secondary,
                move || markdown::page(entry.label, doc),
                window,
                cx,
            )
        });
        let source = entry
            .page
            .map(|page| Link::new("source", "Source").href(source_url(page)));
        let instead = doc.map(|doc| {
            let gallery = cx.entity();
            let items = doc.instead.iter().map(move |&(name, text)| {
                let gallery = gallery.clone();

                div()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_1)
                    .child(Link::new(name, name).on_click(move |_, _, cx| {
                        gallery.update(cx, |gallery, cx| gallery.show_label(name, cx))
                    }))
                    .child(div().text_color(colors.ink_muted).child(text))
            });

            div()
                .mt(tokens::SPACE_4)
                .pt(tokens::SPACE_3)
                .border_t_1()
                .border_color(colors.line)
                .flex()
                .flex_col()
                .gap(tokens::SPACE_1)
                .text_size(px(13.0))
                .line_height(px(20.0))
                .child(
                    div()
                        .font_weight(FontWeight::SEMIBOLD)
                        .child("Consider instead"),
                )
                .child(
                    div()
                        .flex()
                        .flex_wrap()
                        .gap_x(tokens::SPACE_6)
                        .gap_y(tokens::SPACE_1)
                        .children(items),
                )
        });

        div()
            .flex()
            .flex_col()
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .justify_between()
                    .gap(tokens::SPACE_3)
                    .child(div().text_style(tokens::TEXT_H1).child(entry.label))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap(tokens::SPACE_4)
                            .text_size(px(13.0))
                            .children(copy)
                            .children(source),
                    ),
            )
            .when(limited.clone().next().is_some(), |header| {
                header
                    .child(
                        div()
                            .flex()
                            .flex_wrap()
                            .gap(tokens::SPACE_2)
                            .mt(tokens::SPACE_3)
                            .children(badges),
                    )
                    .child(div().mt(tokens::SPACE_2).children(notes))
            })
            .children(doc.map(|doc| {
                div()
                    .mt(tokens::SPACE_2)
                    .max_w(px(640.0))
                    .text_color(colors.ink_muted)
                    .text_size(px(16.0))
                    .line_height(px(24.0))
                    .child(doc.summary)
            }))
            .children(instead)
    }

    fn pager(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let previous = self.current.checked_sub(1);
        let next = Some(self.current + 1).filter(|&index| index < self.all.len());
        let line = cx.theme().colors.line;
        let button = |id: &'static str, side: &str, index: usize, cx: &mut Context<Self>| {
            Button::new(id, format!("{side}: {}", self.all[index].1.label))
                .variant(ButtonVariant::Ghost)
                .block(true)
                .on_click(cx.listener(move |gallery, _, _, cx| gallery.show(index, cx)))
        };
        let previous = previous.map(|index| {
            button("previous", "Previous", index, cx).icon(IconName::ArrowBack)
        });
        let next = next.map(|index| {
            button("next", "Next", index, cx).trailing_icon(IconName::ArrowForward)
        });

        div()
            .flex()
            .border_1()
            .border_color(line)
            .child(div().flex_1().p(tokens::SPACE_2).children(previous))
            .child(
                div()
                    .flex_1()
                    .p(tokens::SPACE_2)
                    .border_l_1()
                    .border_color(line)
                    .children(next),
            )
    }

    fn full_page(
        &mut self,
        doc: &'static Doc,
        parts: &mut Vec<Part>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        if let Some(playground) = doc.playground {
            let view = self.view((doc.name, "Playground"), playground, window, cx);

            parts.push(Part::new(dense(self.density, view), tokens::SPACE_6).titled("Playground"));
        }

        parts.push(Part::new(heading("Examples"), tokens::SPACE_12).titled("Examples"));

        for (index, example) in doc.examples.iter().enumerate() {
            let gap = if index == 0 {
                tokens::SPACE_3
            } else {
                tokens::SPACE_8
            };
            let view = self.view((doc.name, example.title), example.view, window, cx);
            let block = self.example(doc, example, parts.len(), view, cx);

            parts.push(Part::new(block, gap).sub(example.title));
        }

        let react = react_api::find(doc.name);
        let react_anatomy = react.and_then(|react| react.anatomy);
        let anatomy = match self.language {
            Language::Rust => doc.anatomy.map(|code| ("GPUI", code)),
            Language::Tsx => react_anatomy.map(|code| ("React", code)),
        };
        let anatomy = anatomy
            .or(doc.anatomy.map(|code| ("GPUI", code)))
            .or(react_anatomy.map(|code| ("React", code)));

        if let Some((package, code)) = anatomy {
            let block = CodeBlock::new((doc.name, 0usize), code).title(package);
            let has_both = doc.anatomy.is_some() && react_anatomy.is_some();
            let control = has_both.then(|| self.languages("anatomy-language".to_string(), parts.len(), cx));

            parts.push(section_with("Anatomy", control, block));
        }

        let api = match (self.language, react) {
            (Language::Tsx, Some(react)) => reference::api(react.api, Language::Tsx, cx),
            _ => reference::api(doc.api, Language::Rust, cx),
        };
        let control = react.map(|_| self.languages("api-language".to_string(), parts.len(), cx));

        parts.push(section_with("API", control, api));

        if !doc.keyboard.is_empty() {
            parts.push(section("Keyboard", reference::keyboard(doc.keyboard, cx)));
        }

        if !doc.mouse.is_empty() {
            parts.push(section("Mouse", reference::mouse(doc.mouse, cx)));
        }

        parts.push(section("Guidelines", reference::guidelines(doc, cx)));
    }

    /// The switch of the package that the examples, the anatomy and the API show. `child` is the
    /// part of the page it is in.
    fn languages(
        &self,
        id: String,
        child: usize,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let gallery = cx.entity();

        language_control(id, self.language, move |language, window, cx| {
            gallery.update(cx, |gallery, cx| {
                gallery.show_language(language, child, window, cx)
            })
        })
    }

    /// The parts above change height with the package, so the part of the switch is scrolled back
    /// to its place once they are laid out. A shorter page can clamp the offset before that, so the
    /// new one starts from the old.
    fn show_language(
        &mut self,
        language: Language,
        child: usize,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let before = self.scroll.bounds_for_item(child);
        let mut offset = self.scroll.offset();

        self.language = language;
        cx.notify();
        // The next frame starts before the page is laid out again, so the one after it has the
        // new places.
        cx.on_next_frame(window, move |_, window, cx| {
            cx.on_next_frame(window, move |gallery, _, cx| {
                let after = gallery.scroll.bounds_for_item(child);

                if let Some((before, after)) = before.zip(after) {
                    offset.y += before.top() - after.top();
                    gallery.scroll.set_offset(offset);
                    cx.notify();
                }
            });
        });
    }

    fn example(
        &self,
        doc: &'static Doc,
        example: &'static Example,
        child: usize,
        view: AnyView,
        cx: &mut Context<Self>,
    ) -> Div {
        let colors = cx.theme().colors.clone();
        let stage = div()
            .flex()
            .flex_col()
            .justify_center()
            .min_h(px(144.0))
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_8)
            .border_1()
            .border_color(colors.line)
            .text_size(self.density.text_size())
            .line_height(self.density.line_height())
            .when(!example.is_wide, |stage| stage.items_center())
            .child(dense(self.density, view));
        let id = format!("{}-{}", doc.name, example.title);
        let source = match self.language {
            Language::Rust => example.rust,
            Language::Tsx => example.tsx,
        };
        let languages = self.languages(format!("{id}-language"), child, cx);
        let code = Code::new(id, source).languages(languages);

        div()
            .flex()
            .flex_col()
            .child(
                div()
                    .text_style(tokens::TEXT_H3)
                    .child(example.title),
            )
            .child(
                div()
                    .mt(tokens::SPACE_1)
                    .mb(tokens::SPACE_3)
                    .text_color(colors.ink_muted)
                    .child(example.text),
            )
            .child(stage)
            .child(div().mt(px(-1.0)).child(code))
    }

    /// The Overview page of a component without a full page, then its specimen tabs.
    fn plain_page(
        &mut self,
        entry: &'static Entry,
        parts: &mut Vec<Part>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let Some(name) = entry.page else {
            let missing = EmptyState::new()
                .child(EmptyStateTitle::new("Not in GPUI"))
                .child(EmptyStateDescription::new(entry.gpui_note));

            parts.push(Part::new(missing, tokens::SPACE_6));

            return;
        };
        let page = page(name);
        // Open popups and menus in the demos are laid out over the page, so the box keeps the
        // height of the screenshot to hold them.
        let overview_height = px(page.size.1) - tokens::SPACE_4 * 2.0;
        let views = std::iter::once((OVERVIEW, page.view))
            .chain(page.tabs.iter().map(|tab| (tab.label, tab.view)));

        for (label, make) in views {
            let view = self.view((page.name, label), make, window, cx);
            let min_height = if label == OVERVIEW {
                overview_height
            } else {
                px(0.0)
            };
            let content = div()
                .min_h(min_height)
                .p(tokens::SPACE_4)
                .border_1()
                .border_color(cx.theme().colors.line)
                .text_size(self.density.text_size())
                .line_height(self.density.line_height())
                .child(dense(self.density, view));

            parts.push(section(label, content));
        }
    }

    fn view(
        &mut self,
        key: (&'static str, &'static str),
        make: fn(&mut Window, &mut App) -> AnyView,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyView {
        self.views
            .entry(key)
            .or_insert_with(|| make(window, cx))
            .clone()
    }
}

fn source_url(page: &str) -> String {
    format!("{SOURCE}/{}.rs", source_file(page))
}

fn source_file(page: &str) -> &str {
    match page {
        "channel_strip" => "strip",
        page => page,
    }
}

fn heading(title: impl Into<SharedString>) -> Div {
    div().text_style(tokens::TEXT_H2).child(title.into())
}

/// A titled section: the heading over its content.
fn section(title: &'static str, content: impl IntoElement) -> Part {
    section_with(title, None::<Div>, content)
}

/// A titled section with a control at the end of its heading.
fn section_with(
    title: &'static str,
    control: Option<impl IntoElement>,
    content: impl IntoElement,
) -> Part {
    let head = div()
        .flex()
        .items_center()
        .justify_between()
        .child(heading(title))
        .children(control.map(|control| dense(Density::Compact, control)));
    let block = div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .child(head)
        .child(content);

    Part::new(block, tokens::SPACE_12).titled(title)
}

#[cfg(test)]
mod tests {
    use super::source_file;
    use crate::catalog::GROUPS;
    use std::path::Path;

    #[test]
    fn every_source_link_is_a_file_of_the_crate() {
        let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../packages/gpui/src/components");
        let pages = GROUPS
            .iter()
            .flat_map(|group| group.entries)
            .filter_map(|entry| entry.page);

        for page in pages {
            assert!(folder.join(format!("{}.rs", source_file(page))).is_file(), "{page}");
        }
    }
}
