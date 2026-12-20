use super::Size;
use super::button::ButtonVariant;
use super::icon_button::IconButton;
use crate::icon_name::IconName;
use crate::shared::{Fade, scrollbar};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ClickEvent, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce,
    Role, ScrollHandle, SharedString, Window, div, prelude::*, px,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;

type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// The most actions an [`AppBar`] shows. More are ignored.
const MAX_ACTIONS: usize = 2;

/// The 56px row and the line under it.
const BAR_HEIGHT: f32 = 57.0;

/// 8px of padding, 40px of text, 16px of padding and the bottom line, as the box React sizes by
/// its content.
const LARGE_TITLE_HEIGHT: f32 = 65.0;

/// Where the large title text starts under the top of the screen: its 8px of padding.
const LARGE_TEXT_TOP: f32 = 8.0;

/// The line height of the large title text. The bar covers it fully once scrolled by
/// `LARGE_TEXT_TOP + LARGE_TEXT_HEIGHT`, the same 48px as React.
const LARGE_TEXT_HEIGHT: f32 = 40.0;

/// How much of the large title text is under the bar, from 0 (fully visible) to 1 (fully covered).
/// The bar title fades in with it and the large one fades out, so one of them is always visible.
fn collapse_progress(large: bool, scrolled: f32) -> f32 {
    if !large {
        return 1.0;
    }

    ((scrolled - LARGE_TEXT_TOP) / LARGE_TEXT_HEIGHT).clamp(0.0, 1.0)
}

/// An icon button at the end of an [`AppBar`]. The label names it, since only the icon shows.
pub struct AppBarAction {
    icon: IconName,
    label: SharedString,
    on_click: Option<ClickHandler>,
}

impl AppBarAction {
    pub fn new(icon: IconName, label: impl Into<SharedString>) -> Self {
        Self {
            icon,
            label: label.into(),
            on_click: None,
        }
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

/// The top bar of a screen: an optional back button, a title that truncates, up to two actions and
/// a 1px line under it. Children are the screen, drawn under the bar in a scrolling area, so the
/// bar stays in place.
///
/// With `large` the title is also drawn large at the top of the screen. The bar title
/// fades in as the large one goes under the bar (and the large one fades out), tied to the scroll
/// offset. The line appears once the large title is fully covered. The bar never changes height.
#[derive(IntoElement)]
pub struct AppBar {
    id: ElementId,
    actions: Vec<AppBarAction>,
    back_label: Option<SharedString>,
    children: Vec<AnyElement>,
    large: bool,
    on_back: Option<ClickHandler>,
    title: SharedString,
}

impl AppBar {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            back_label: None,
            children: Vec::new(),
            large: false,
            on_back: None,
            title: title.into(),
        }
    }

    pub fn action(mut self, action: AppBarAction) -> Self {
        self.actions.push(action);
        self
    }

    /// Names the back button. Default "Back".
    pub fn back_label(mut self, back_label: impl Into<SharedString>) -> Self {
        self.back_label = Some(back_label.into());
        self
    }

    /// Draws the title large under the bar until the screen scrolls past it.
    pub fn large(mut self, large: bool) -> Self {
        self.large = large;
        self
    }

    /// Shows the back button and runs this when it is pressed.
    pub fn on_back(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_back = Some(Rc::new(handler));
        self
    }
}

impl ParentElement for AppBar {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for AppBar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let back_label = self.back_label.unwrap_or_else(|| cx.text(Text::MobileBack));
        let progress = collapse_progress(self.large, -f32::from(scroll.offset().y));
        let is_hidden = self.large && progress < 1.0;
        let fade = Fade::keyed(
            (self.id.clone(), "line"),
            usize::from(is_hidden),
            window,
            cx,
        );
        let colors = &cx.theme().colors;
        let line = fade.color(if is_hidden {
            [gpui::transparent_black(); 3]
        } else {
            [colors.line; 3]
        });
        let bar = scrollbar(&scroll, ScrollbarAxis::Vertical, cx);
        let has_body = self.large || !self.children.is_empty();

        let title = div()
            .flex_1()
            .min_w_0()
            .truncate()
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(px(18.0))
            .line_height(px(24.0))
            .when(self.large, |title| title.opacity(progress))
            .child(self.title.clone());
        let back = self.on_back.map(|handler| {
            div().ml(-tokens::SPACE_2).child(
                IconButton::new((self.id.clone(), "back"), back_label, IconName::ArrowBack)
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Lg)
                    .on_click(move |event, window, cx| handler(event, window, cx)),
            )
        });
        let actions =
            self.actions
                .into_iter()
                .take(MAX_ACTIONS)
                .enumerate()
                .map(|(index, action)| {
                    let button = IconButton::new(
                        (self.id.clone(), format!("action-{index}")),
                        action.label,
                        action.icon,
                    )
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Lg);

                    match action.on_click {
                        Some(handler) => {
                            button.on_click(move |event, window, cx| handler(event, window, cx))
                        }
                        None => button,
                    }
                });

        div()
            .id(self.id.clone())
            .flex()
            .flex_col()
            .size_full()
            .min_h_0()
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .child(
                div()
                    .id((self.id.clone(), "bar"))
                    .role(Role::Banner)
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(tokens::SPACE_1)
                    .min_h(px(BAR_HEIGHT))
                    .pl(tokens::SPACE_4)
                    .pr(tokens::SPACE_2)
                    .border_b_1()
                    .border_color(line)
                    .children(back)
                    .child(title)
                    .child(div().flex().flex_none().items_center().children(actions)),
            )
            .when(has_body, |screen| {
                screen.child(
                    div()
                        .relative()
                        .flex_1()
                        .min_h_0()
                        .child(
                            div()
                                .id((self.id.clone(), "screen"))
                                .size_full()
                                .overflow_y_scroll()
                                .track_scroll(&scroll)
                                .on_scroll(|_, window, _| {
                                    window.on_next_frame(|window, _| window.refresh());
                                })
                                .when(self.large, |body| {
                                    body.child(
                                        div()
                                            .id((self.id.clone(), "title"))
                                            .h(px(LARGE_TITLE_HEIGHT))
                                            .px(tokens::SPACE_4)
                                            .pt(tokens::SPACE_2)
                                            .pb(tokens::SPACE_4)
                                            .border_b_1()
                                            .border_color(colors.line)
                                            .role(Role::Heading)
                                            .aria_level(1)
                                            .aria_label(self.title.clone())
                                            .child(
                                                div()
                                                    .truncate()
                                                    .font_weight(FontWeight::SEMIBOLD)
                                                    .text_size(px(32.0))
                                                    .line_height(px(LARGE_TEXT_HEIGHT))
                                                    .opacity(1.0 - progress)
                                                    .child(self.title),
                                            ),
                                    )
                                })
                                .children(self.children),
                        )
                        .child(bar),
                )
            })
    }
}

#[cfg(test)]
mod tests {
    use super::{LARGE_TEXT_HEIGHT, LARGE_TEXT_TOP, collapse_progress};

    #[test]
    fn the_bar_title_fades_in_while_the_large_title_goes_under() {
        assert_eq!(collapse_progress(false, 0.0), 1.0);
        assert_eq!(collapse_progress(true, 0.0), 0.0);
        assert_eq!(collapse_progress(true, LARGE_TEXT_TOP), 0.0);
        assert_eq!(
            collapse_progress(true, LARGE_TEXT_TOP + LARGE_TEXT_HEIGHT / 2.0),
            0.5
        );
        assert_eq!(
            collapse_progress(true, LARGE_TEXT_TOP + LARGE_TEXT_HEIGHT),
            1.0
        );
        assert_eq!(collapse_progress(true, 500.0), 1.0);
    }

    #[test]
    fn one_title_is_always_at_least_half_visible() {
        let mut previous = 0.0;

        for scrolled in 0..120 {
            let progress = collapse_progress(true, scrolled as f32);

            assert!(progress >= previous);
            assert!(progress.max(1.0 - progress) >= 0.5);
            previous = progress;
        }
    }
}
