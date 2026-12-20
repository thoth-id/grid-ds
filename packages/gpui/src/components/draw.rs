//! The [`Pen`] and [`Face`] that canvas components such as charts, meters and `FlowGraph` paint
//! with.

use gpui::{
    App, BorderStyle, Bounds, BoxShadow, Corners, Font, FontWeight, Hsla, PathBuilder, Pixels,
    Point, SharedString, TextAlign, TextRun, Window, fill as fill_quad, font,
    outline as outline_quad, point, px, size,
};

/// A font, size and line height for text painted on a canvas.
#[derive(Clone, Copy)]
pub(super) struct Face {
    family: &'static str,
    weight: FontWeight,
    size: f32,
    line_height: f32,
}

impl Face {
    pub(super) const fn new(family: &'static str, size: f32, line_height: f32) -> Self {
        Self {
            family,
            weight: FontWeight::NORMAL,
            size,
            line_height,
        }
    }

    pub(super) const fn weight(mut self, weight: FontWeight) -> Self {
        self.weight = weight;
        self
    }

    /// The baseline of a line of text whose line box starts at `top`.
    pub(super) fn baseline(self, top: f32) -> f32 {
        top + self.ascent()
    }

    fn ascent(self) -> f32 {
        (self.line_height - self.size * 1.3) / 2.0 + self.size * 1.025
    }

    fn font(self) -> Font {
        let mut font = font(self.family);

        font.weight = self.weight;

        font
    }
}

/// Which point of the text sits at the `x` it is drawn at.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(super) enum Anchor {
    Start,
    Middle,
    End,
}

/// Paints shapes at coordinates in points from the top left corner of a canvas. Every line it
/// draws on the pixel grid is one device pixel wide and crisp.
pub(super) struct Pen<'a> {
    alpha: f32,
    pub(super) window: &'a mut Window,
    pub(super) cx: &'a mut App,
    pub(super) bounds: Bounds<Pixels>,
}

impl<'a> Pen<'a> {
    pub(super) fn new(bounds: Bounds<Pixels>, window: &'a mut Window, cx: &'a mut App) -> Self {
        Self {
            alpha: 1.0,
            window,
            cx,
            bounds,
        }
    }

    /// Draws what `draw` paints at `alpha` of its opacity, like CSS `opacity` on a group.
    pub(super) fn faded(&mut self, alpha: f32, draw: impl FnOnce(&mut Self)) {
        let before = std::mem::replace(&mut self.alpha, alpha);

        draw(self);
        self.alpha = before;
    }

    fn tone(&self, color: Hsla) -> Hsla {
        Hsla {
            a: color.a * self.alpha,
            ..color
        }
    }

    pub(super) fn width(&self) -> f32 {
        f32::from(self.bounds.size.width)
    }

    pub(super) fn height(&self) -> f32 {
        f32::from(self.bounds.size.height)
    }

    fn at(&self, x: f32, y: f32) -> Point<Pixels> {
        point(self.bounds.origin.x + px(x), self.bounds.origin.y + px(y))
    }

    pub(super) fn fill(&mut self, x: f32, y: f32, width: f32, height: f32, color: Hsla) {
        if width <= 0.0 || height <= 0.0 {
            return;
        }

        let bounds = Bounds::new(self.at(x, y), size(px(width), px(height)));

        self.window.paint_quad(fill_quad(bounds, self.tone(color)));
    }

    /// A rectangle with a border drawn inside its edges.
    pub(super) fn frame(
        &mut self,
        x: f32,
        y: f32,
        width: f32,
        height: f32,
        border: f32,
        color: Hsla,
    ) {
        let bounds = Bounds::new(self.at(x, y), size(px(width), px(height)));
        let mut quad = outline_quad(bounds, self.tone(color), BorderStyle::Solid);

        quad.border_widths = px(border).into();
        self.window.paint_quad(quad);
    }

    /// The shadow of a floating layer drawn under `x`, `y`, `width` and `height`.
    pub(super) fn shadow(
        &mut self,
        x: f32,
        y: f32,
        width: f32,
        height: f32,
        shadows: &[BoxShadow],
    ) {
        let bounds = Bounds::new(self.at(x, y), size(px(width), px(height)));

        let shadows: Vec<BoxShadow> = shadows
            .iter()
            .map(|shadow| BoxShadow {
                color: self.tone(shadow.color),
                ..*shadow
            })
            .collect();

        self.window
            .paint_drop_shadows(bounds, Corners::default(), &shadows);
    }

    /// A 1px horizontal line centered on `y`.
    pub(super) fn hline(&mut self, x1: f32, x2: f32, y: f32, color: Hsla) {
        self.fill(x1, y.round() - 0.5, x2 - x1, 1.0, color);
    }

    /// A 1px vertical line centered on `x`.
    pub(super) fn vline(&mut self, x: f32, y1: f32, y2: f32, color: Hsla) {
        self.fill(x.round() - 0.5, y1, 1.0, y2 - y1, color);
    }

    /// A line of `width` that may be dashed, with miter joins at the corners.
    pub(super) fn stroke(
        &mut self,
        points: &[(f32, f32)],
        width: f32,
        color: Hsla,
        dash: Option<[f32; 2]>,
    ) {
        self.pattern(
            points,
            width,
            color,
            dash.as_ref().map_or(&[], |dash| dash.as_slice()),
        );
    }

    /// A line of `width` drawn with the dash pattern `dash`, alternating on and off lengths. An
    /// empty pattern draws it solid.
    pub(super) fn pattern(&mut self, points: &[(f32, f32)], width: f32, color: Hsla, dash: &[f32]) {
        let [first, rest @ ..] = points else {
            return;
        };

        let mut builder = PathBuilder::stroke(px(width));

        if !dash.is_empty() {
            let lengths: Vec<Pixels> = dash.iter().map(|&length| px(length)).collect();

            builder = builder.dash_array(&lengths);
        }

        builder.move_to(self.at(first.0, first.1));

        for &(x, y) in rest {
            builder.line_to(self.at(x, y));
        }

        if let Ok(path) = builder.build() {
            self.window.paint_path(path, self.tone(color));
        }
    }

    /// The width that `text` takes in `face`.
    pub(super) fn measure(&mut self, text: &str, face: Face) -> f32 {
        f32::from(self.shape(text, face, gpui::black()).width)
    }

    /// Draws `text` with its baseline at `y`. Returns the width it took.
    pub(super) fn text(
        &mut self,
        text: &str,
        x: f32,
        baseline: f32,
        face: Face,
        color: Hsla,
        anchor: Anchor,
    ) -> f32 {
        let line = self.shape(text, face, self.tone(color));
        let width = f32::from(line.width);
        let left = match anchor {
            Anchor::Start => x,
            Anchor::Middle => x - width / 2.0,
            Anchor::End => x - width,
        };
        let origin = self.at(left, baseline - face.ascent());

        line.paint(
            origin,
            px(face.line_height),
            TextAlign::Left,
            None,
            self.window,
            self.cx,
        )
        .ok();

        width
    }

    fn shape(&mut self, text: &str, face: Face, color: Hsla) -> gpui::ShapedLine {
        let text: SharedString = text.to_string().into();
        let run = TextRun {
            len: text.len(),
            font: face.font(),
            color,
            background_color: None,
            underline: None,
            strikethrough: None,
        };

        self.window
            .text_system()
            .shape_line(text, px(face.size), &[run], None)
    }
}
