//! An element that draws its child in another density than the rest of the window.

use gpui::{
    AnyElement, App, Bounds, Element, ElementId, GlobalElementId, InspectorElementId, IntoElement,
    LayoutId, Pixels, Window,
};
use grid_gpui::{Density, Theme};

/// Grid has one density for the app, so this swaps it while the child is laid out and painted.
/// The child gets the text size of its density from its own styles, not from here.
pub struct Dense {
    child: AnyElement,
    density: Density,
}

pub fn dense(density: Density, child: impl IntoElement) -> Dense {
    Dense {
        child: child.into_any_element(),
        density,
    }
}

fn with_density<R>(density: Density, cx: &mut App, run: impl FnOnce(&mut App) -> R) -> R {
    let previous = std::mem::replace(&mut cx.global_mut::<Theme>().density, density);
    let result = run(cx);

    cx.global_mut::<Theme>().density = previous;

    result
}

impl Element for Dense {
    type RequestLayoutState = ();
    type PrepaintState = ();

    fn id(&self) -> Option<ElementId> {
        None
    }

    fn source_location(&self) -> Option<&'static std::panic::Location<'static>> {
        None
    }

    fn request_layout(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, ()) {
        let layout = with_density(self.density, cx, |cx| self.child.request_layout(window, cx));

        (layout, ())
    }

    fn prepaint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        with_density(self.density, cx, |cx| {
            self.child.prepaint(window, cx);
        });
    }

    fn paint(
        &mut self,
        _id: Option<&GlobalElementId>,
        _inspector_id: Option<&InspectorElementId>,
        _bounds: Bounds<Pixels>,
        _layout: &mut (),
        _prepaint: &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        with_density(self.density, cx, |cx| self.child.paint(window, cx));
    }
}
