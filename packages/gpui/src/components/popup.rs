use super::motion::{Enter, animate_child};
use gpui::{
    Anchor, AnyElement, App, Bounds, Div, ElementId, InteractiveElement, Interactivity,
    IntoElement, ParentElement, Pixels, Point, Refineable, RenderOnce, Stateful,
    StatefulInteractiveElement, StyleRefinement, Styled, Window, canvas, deferred, div, point, px,
};
use gpui_base::{Align, LayoutDirection, POPUP_PRIORITY, Placement, Positioner};

/// Distance kept between a panel and the window edge.
const WINDOW_MARGIN: Pixels = px(8.0);

#[derive(Default)]
struct Trigger {
    bounds: Bounds<Pixels>,
    captured: bool,
}

/// A trigger and the panel that floats beside it, which every floating component builds on.
///
/// Like `gpui_base::Popup`, but a panel that does not fit on its side inside the window opens on
/// the opposite side, and one that overflows along the other axis shifts to stay inside. With
/// `flip(false)` it only shifts.
#[derive(IntoElement)]
pub(crate) struct Popup {
    id: ElementId,
    base: Stateful<Div>,
    enter: Enter,
    style: StyleRefinement,
    align: Align,
    flip: bool,
    offset: Pixels,
    placement: Placement,
    trigger: AnyElement,
    content: Option<AnyElement>,
}

impl Popup {
    pub fn new(id: impl Into<ElementId>, trigger: impl IntoElement) -> Self {
        let id = id.into();

        Self {
            base: div().id(id.clone()),
            enter: Enter::POP,
            id,
            style: StyleRefinement::default(),
            align: Align::Start,
            flip: true,
            offset: px(0.0),
            placement: Placement::Bottom,
            trigger: trigger.into_any_element(),
            content: None,
        }
    }

    /// Sets the corner of the panel that touches the trigger, as in GPUI: `TopLeft` hangs the panel
    /// below the trigger from its left edge.
    pub fn anchor(self, anchor: Anchor) -> Self {
        let (placement, align) = spot(anchor);

        self.place(placement, align)
    }

    /// The side of the trigger the panel opens on and how it lines up along it.
    pub fn place(mut self, placement: Placement, align: Align) -> Self {
        self.placement = placement;
        self.align = align;

        self
    }

    /// Sets how the panel appears. It drops in by default.
    pub fn enter(mut self, enter: Enter) -> Self {
        self.enter = enter;
        self
    }

    pub fn flip(mut self, flip: bool) -> Self {
        self.flip = flip;
        self
    }

    /// Gap from the trigger along the side the panel opens on.
    pub fn offset(mut self, offset: Pixels) -> Self {
        self.offset = offset;
        self
    }

    pub fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }
}

/// The side and alignment a corner anchor stands for.
fn spot(anchor: Anchor) -> (Placement, Align) {
    match anchor {
        Anchor::TopLeft => (Placement::Bottom, Align::Start),
        Anchor::TopCenter => (Placement::Bottom, Align::Center),
        Anchor::TopRight => (Placement::Bottom, Align::End),
        Anchor::BottomLeft => (Placement::Top, Align::Start),
        Anchor::BottomCenter => (Placement::Top, Align::Center),
        Anchor::BottomRight => (Placement::Top, Align::End),
        Anchor::LeftCenter => (Placement::Right, Align::Center),
        Anchor::RightCenter => (Placement::Left, Align::Center),
    }
}

/// The corner of the panel and the point of the trigger it meets, for a panel that does not flip.
/// Start and End along the top and bottom sides follow the layout direction.
fn corner(
    trigger: Bounds<Pixels>,
    placement: Placement,
    align: Align,
    offset: Pixels,
    direction: LayoutDirection,
) -> (Anchor, Point<Pixels>) {
    let align = match (placement, align, direction.is_rtl()) {
        (Placement::Top | Placement::Bottom, Align::Start, true) => Align::End,
        (Placement::Top | Placement::Bottom, Align::End, true) => Align::Start,
        (_, align, _) => align,
    };

    match (placement, align) {
        (Placement::Bottom, Align::Start) => (
            Anchor::TopLeft,
            trigger.bottom_left() + point(px(0.0), offset),
        ),
        (Placement::Bottom, Align::Center) => (
            Anchor::TopCenter,
            trigger.bottom_center() + point(px(0.0), offset),
        ),
        (Placement::Bottom, Align::End) => (
            Anchor::TopRight,
            trigger.bottom_right() + point(px(0.0), offset),
        ),
        (Placement::Top, Align::Start) => {
            (Anchor::BottomLeft, trigger.origin - point(px(0.0), offset))
        }
        (Placement::Top, Align::Center) => (
            Anchor::BottomCenter,
            trigger.top_center() - point(px(0.0), offset),
        ),
        (Placement::Top, Align::End) => (
            Anchor::BottomRight,
            trigger.top_right() - point(px(0.0), offset),
        ),
        (Placement::Right, Align::Start) => (
            Anchor::TopLeft,
            trigger.top_right() + point(offset, px(0.0)),
        ),
        (Placement::Right, Align::Center) => (
            Anchor::LeftCenter,
            trigger.right_center() + point(offset, px(0.0)),
        ),
        (Placement::Right, Align::End) => (
            Anchor::BottomLeft,
            trigger.bottom_right() + point(offset, px(0.0)),
        ),
        (Placement::Left, Align::Start) => {
            (Anchor::TopRight, trigger.origin - point(offset, px(0.0)))
        }
        (Placement::Left, Align::Center) => (
            Anchor::RightCenter,
            trigger.left_center() - point(offset, px(0.0)),
        ),
        (Placement::Left, Align::End) => (
            Anchor::BottomRight,
            trigger.bottom_left() - point(offset, px(0.0)),
        ),
    }
}

impl Styled for Popup {
    fn style(&mut self) -> &mut StyleRefinement {
        &mut self.style
    }
}

impl InteractiveElement for Popup {
    fn interactivity(&mut self) -> &mut Interactivity {
        self.base.interactivity()
    }
}

impl StatefulInteractiveElement for Popup {}

impl RenderOnce for Popup {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state =
            window.use_keyed_state((self.id.clone(), "anchor"), cx, |_, _| Trigger::default());
        let direction = LayoutDirection::global(cx);
        let (enter, enter_id) = (self.enter, (self.id.clone(), "enter"));
        let offset = self.offset;
        let has_content = self.content.is_some();
        let mut base = self.base.child(self.trigger).child(
            canvas(
                {
                    let state = state.clone();

                    move |bounds, window, cx| {
                        let first = state.update(cx, |state, _| {
                            let first = !state.captured;

                            state.bounds = bounds;
                            state.captured = true;

                            first
                        });

                        if first && has_content {
                            window.request_animation_frame();
                        }
                    }
                },
                |_, _, _, _| {},
            )
            .absolute()
            .size_full()
            .top_0()
            .left_0(),
        );

        base.style().refine(&self.style);

        let Some(content) = self.content else {
            return base;
        };

        if !state.read(cx).captured {
            return base;
        }

        let trigger = state.read(cx).bounds;
        let positioner = if self.flip {
            Positioner::side(trigger)
                .placement(self.placement)
                .align(self.align)
                .offset(offset)
        } else {
            let (anchor, position) = corner(trigger, self.placement, self.align, offset, direction);

            Positioner::corner(anchor, position)
        };

        base.child(
            deferred(
                positioner
                    .margin(WINDOW_MARGIN)
                    .occlude()
                    .child(animate_child(content, enter_id, enter, cx)),
            )
            .with_priority(POPUP_PRIORITY),
        )
    }
}
