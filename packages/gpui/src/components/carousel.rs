use super::icon_button::IconButton;
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, DefiniteLength, ElementId, IntoElement, ParentElement, Pixels, RenderOnce,
    Role, ScrollHandle, SharedString, Window, div, point, prelude::*, px, relative,
};

/// A row of slides that scrolls sideways one slide at a time, with joined previous and next
/// buttons under it. Each child is a slide. Focus the track and press the left and right arrows,
/// or use the buttons.
///
/// It moves by whole slides: there is no smooth scrolling and a wheel or trackpad scroll does not
/// snap to a slide.
#[derive(IntoElement)]
pub struct Carousel {
    id: ElementId,
    label: Option<SharedString>,
    slide_width: DefiniteLength,
    slides: Vec<AnyElement>,
}

impl Carousel {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: None,
            slide_width: relative(0.8).into(),
            slides: Vec::new(),
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The width of a slide, in pixels or as a share of the track. Default 80%.
    pub fn slide_width(mut self, slide_width: impl Into<DefiniteLength>) -> Self {
        self.slide_width = slide_width.into();
        self
    }
}

impl ParentElement for Carousel {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.slides.extend(elements);
    }
}

/// Moves `scroll` by `direction` slides, snapping to the slide it ends on.
fn step(scroll: &ScrollHandle, slide: Pixels, direction: isize, window: &mut Window) {
    if slide <= px(0.0) {
        return;
    }

    let offset = scroll.offset();
    let current = (-f32::from(offset.x) / f32::from(slide)).round() as isize;
    let target = (current + direction).max(0);
    let x = (-(slide * target as f32)).max(-scroll.max_offset().x);

    scroll.set_offset(point(x, offset.y));
    window.refresh();
}

impl RenderOnce for Carousel {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let colors = cx.theme().colors.clone();
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let count = self.slides.len();
        let track_width = scroll.bounds().size.width;
        let slide = match self.slide_width {
            DefiniteLength::Absolute(length) => length.to_pixels(window.rem_size()),
            DefiniteLength::Fraction(share) => track_width * share,
        };

        let slides: Vec<AnyElement> = self
            .slides
            .into_iter()
            .enumerate()
            .map(|(index, content)| {
                div()
                    .id((self.id.clone(), format!("slide-{index}")))
                    .role(Role::Group)
                    .aria_label(cx.text_with(
                        Text::CarouselSlide,
                        &[("i", &(index + 1)), ("n", &count)],
                    ))
                    .flex_none()
                    .w(self.slide_width)
                    .min_w_0()
                    .when(index + 1 < count, |slide| {
                        slide.border_r_1().border_color(colors.line)
                    })
                    .child(content)
                    .into_any_element()
            })
            .collect();

        let button = |name: &'static str, label: SharedString, icon: IconName, direction: isize| {
            let scroll = scroll.clone();

            IconButton::new((self.id.clone(), name), label, icon)
                .on_click(move |_, window, _| step(&scroll, slide, direction, window))
        };
        let key_scroll = scroll.clone();

        div()
            .id(self.id.clone())
            .role(Role::Region)
            .when_some(self.label, |carousel, label| carousel.aria_label(label))
            .flex()
            .flex_col()
            .child(
                div().relative().child(
                div()
                    .id((self.id.clone(), "track"))
                    .flex()
                    .overflow_x_scroll()
                    .border_1()
                    .border_color(colors.line)
                    .track_scroll(&scroll)
                    .track_focus(&focus.tab_stop(true))
                    .on_key_down(move |event, window, cx| {
                        let direction = match event.keystroke.key.as_str() {
                            "right" => 1,
                            "left" => -1,
                            _ => return,
                        };

                        step(&key_scroll, slide, direction, window);
                        cx.stop_propagation();
                    })
                    .children(slides),
                )
                .when(shows_focus, |track| track.child(focus_ring(px(1.0), cx))),
            )
            .child(
                div()
                    .flex()
                    .justify_end()
                    .mt(tokens::SPACE_2)
                    .child(button(
                        "previous",
                        cx.text(Text::CarouselPrevious),
                        IconName::ArrowLeft,
                        -1,
                    ))
                    .child(div().ml(px(-1.0)).child(button(
                        "next",
                        cx.text(Text::CarouselNext),
                        IconName::ArrowRight,
                        1,
                    ))),
            )
    }
}
