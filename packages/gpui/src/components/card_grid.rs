use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, Pixels, RenderOnce, Window, canvas,
    div, prelude::*, px,
};

/// Cards in equal columns that share one line between them instead of gaps.
/// The columns are as many as fit at `min_width`, and fewer when there are fewer cards.
#[derive(IntoElement)]
pub struct CardGrid {
    id: ElementId,
    children: Vec<AnyElement>,
    min_width: Pixels,
}

impl CardGrid {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            children: Vec::new(),
            min_width: px(200.0),
        }
    }

    /// The narrowest a column gets. Default 200px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }
}

impl ParentElement for CardGrid {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CardGrid {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let measured = window.use_keyed_state(self.id.clone(), cx, |_, _| None::<Pixels>);
        let count = self.children.len().max(1);
        let columns = match *measured.read(cx) {
            Some(width) => ((width / self.min_width).floor() as usize).clamp(1, count),
            None => count,
        };
        let cell = |column: usize| {
            div()
                .flex()
                .flex_col()
                .flex_1()
                .min_w_0()
                .when(column > 0, |cell| cell.ml(px(-1.0)))
        };
        let mut cells = self.children.into_iter();
        let mut rows = Vec::new();

        while cells.len() > 0 {
            let row = (0..columns).map(|column| match cells.next() {
                Some(child) => cell(column).child(child),
                None => cell(column),
            });

            rows.push(
                div()
                    .flex()
                    .when(!rows.is_empty(), |row| row.mt(px(-1.0)))
                    .children(row),
            );
        }

        div()
            .id(self.id)
            .relative()
            .flex()
            .flex_col()
            .w_full()
            .child(
                canvas(
                    move |bounds, _, cx| {
                        measured.update(cx, |width, cx| {
                            if *width != Some(bounds.size.width) {
                                *width = Some(bounds.size.width);
                                cx.notify();
                            }
                        });
                    },
                    |_, _, _, _| {},
                )
                .absolute()
                .top_0()
                .left_0()
                .size_full(),
            )
            .children(rows)
    }
}
