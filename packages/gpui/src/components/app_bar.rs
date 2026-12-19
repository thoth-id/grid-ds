use super::button::ButtonVariant;
use super::Size;
use super::icon_button::IconButton;
use crate::icon_name::IconName;
use crate::shared::scrollbar;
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

const LARGE_TITLE_HEIGHT: f32 = 64.0;

/// How far the large title scrolls before the bar shows its own: the text spans 8px of padding
/// plus its 40px line, so it is covered by the bar exactly at 48px.
const COLLAPSE_AT: f32 = 8.0 + 40.0;

/// Whether the bar shows its own title: always without a large one, and after the large one has
/// scrolled out of view with it.
fn shows_bar_title(large: bool, scrolled: f32) -> bool {
    !large || scrolled >= COLLAPSE_AT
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
/// With `large` the title is also drawn large at the top of the screen. The bar shows its own title
/// and the line only after the large one has scrolled out of view, and never changes height.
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
        let colors = &cx.theme().colors;
        let is_collapsed = shows_bar_title(self.large, -f32::from(scroll.offset().y));
        let line = if self.large && !is_collapsed {
            gpui::transparent_black()
        } else {
            colors.line
        };
        let bar = scrollbar(&scroll, ScrollbarAxis::Vertical, cx);
        let has_body = self.large || !self.children.is_empty();

        let title = div()
            .flex_1()
            .min_w_0()
            .truncate()
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(px(18.0))
            .line_height(px(24.0))
            .when(self.large && !is_collapsed, |title| title.opacity(0.0))
            .child(self.title.clone());
        let back = self.on_back.map(|handler| {
            div().ml(-tokens::SPACE_2).child(
                IconButton::new((self.id.clone(), "back"), back_label, IconName::ArrowBack)
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Lg)
                    .on_click(move |event, window, cx| handler(event, window, cx)),
            )
        });
        let actions = self
            .actions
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
                    .min_h(px(56.0))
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
                                            .truncate()
                                            .font_weight(FontWeight::SEMIBOLD)
                                            .text_size(px(32.0))
                                            .line_height(px(40.0))
                                            .child(self.title),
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
    use super::{COLLAPSE_AT, shows_bar_title};

    #[test]
    fn the_bar_title_waits_for_the_large_title_to_leave() {
        assert!(shows_bar_title(false, 0.0));
        assert!(!shows_bar_title(true, 0.0));
        assert!(!shows_bar_title(true, COLLAPSE_AT - 1.0));
        assert!(shows_bar_title(true, COLLAPSE_AT));
    }
}
