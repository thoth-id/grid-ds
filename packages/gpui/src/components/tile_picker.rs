use super::Size;
use super::icon::Icon;
use crate::icon_name::IconName;
use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, Tint, cell_ring};
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    AnyElement, App, CursorStyle, Edges, ElementId, FontWeight, ImageSource, IntoElement,
    ObjectFit, Pixels, RenderOnce, Role, SharedString, StyledImage, Window, div, img, prelude::*,
    px,
};
use gpui_base::{Checkbox, CheckboxState, Radio};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

enum Picture {
    Icon(IconName),
    Image(ImageSource),
    Preview(AnyElement),
}

/// One tile of a `TilePicker`. Give it a `preview`, an `image` or an `icon`.
pub struct TileItem {
    description: Option<SharedString>,
    disabled: bool,
    label: SharedString,
    picture: Option<Picture>,
    value: SharedString,
}

impl TileItem {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            description: None,
            disabled: false,
            label: label.into(),
            picture: None,
            value: value.into(),
        }
    }

    /// Sets a short line under the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.picture = Some(Picture::Icon(icon));
        self
    }

    /// A picture that covers the picture area.
    pub fn image(mut self, image: impl Into<ImageSource>) -> Self {
        self.picture = Some(Picture::Image(image.into()));
        self
    }

    /// Any element, drawn to fill the picture area.
    pub fn preview(mut self, preview: impl IntoElement) -> Self {
        self.picture = Some(Picture::Preview(preview.into_any_element()));
        self
    }
}

/// Tiles with a picture, a title and a description, laid out in a grid of joined cells. One tile
/// is chosen by default; with `multiple` any number are. With `Size::Sm` or `Size::Lg` the tiles
/// are small squares with only the icon, for picking an icon or a colour.
#[derive(IntoElement)]
pub struct TilePicker {
    id: ElementId,
    aspect: f32,
    columns: usize,
    disabled: bool,
    items: Vec<TileItem>,
    label: Option<SharedString>,
    locked: bool,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    size: Size,
    value: Vec<SharedString>,
}

impl TilePicker {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            aspect: 16.0 / 10.0,
            columns: 3,
            disabled: false,
            items: Vec::new(),
            label: None,
            locked: false,
            multiple: false,
            on_value_change: None,
            size: Size::Md,
            value: Vec::new(),
        }
    }

    /// Width over height of the picture area. Default 16 / 10.
    pub fn aspect(mut self, aspect: f32) -> Self {
        self.aspect = aspect;
        self
    }

    /// Sets how many tiles a row has. Default 3.
    pub fn columns(mut self, columns: usize) -> Self {
        self.columns = columns.max(1);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = TileItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the group for screen readers. The visible label is the one of the field around it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The value is fixed: the tiles can be focused and are announced, but a click or a key does
    /// not change the choice.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Gets every chosen value, in the order they were chosen. A single choice has one.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// `Md` shows the picture, title and description. `Sm` and `Lg` show only the icon.
    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    /// Sets the chosen values. Leave it out when none is chosen.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for TilePicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let is_group_disabled = self.disabled;
        let enabled: Vec<bool> = self
            .items
            .iter()
            .map(|item| !item.disabled && !is_group_disabled)
            .collect();
        let selected = self
            .items
            .iter()
            .position(|item| self.value.contains(&item.value));
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let values: Vec<SharedString> = self.items.iter().map(|item| item.value.clone()).collect();
        let on_arrow = self.on_value_change.clone().filter(|_| !self.locked);
        let chosen = self.value.clone();
        let theme = cx.theme().clone();
        let colors = &theme.colors;
        let is_icon_only = self.size != Size::Md;
        let icon_size = if self.size == Size::Sm {
            px(20.0)
        } else {
            px(32.0)
        };
        let count = self.items.len();
        let columns = self.columns;

        let mut tiles: Vec<AnyElement> = Vec::new();

        for (index, mut item) in self.items.into_iter().enumerate() {
            item.disabled |= is_group_disabled;
            let is_checked = self.value.contains(&item.value);
            let id = (self.id.clone(), index.to_string());
            let focus = roving.handle(index);
            let shows_focus = !item.disabled
                && focus.is_focused(window)
                && crate::shared::keyboard_focus(window, cx);
            let on_change = self.on_value_change.clone().filter(|_| !self.locked);
            let value = item.value.clone();
            let current = self.value.clone();
            let fade = Fade::keyed(
                (self.id.clone(), format!("fade-{}", item.value)),
                usize::from(is_checked),
                window,
                cx,
            );
            let look = Look {
                aspect: self.aspect,
                colors,
                icon_size,
                is_checked,
                is_icon_only,
                is_locked: self.locked,
                shows_focus,
            };

            tiles.push(if self.multiple {
                let state = if is_checked {
                    CheckboxState::Checked
                } else {
                    CheckboxState::Unchecked
                };

                tile(
                    Checkbox::new(id)
                        .state(state)
                        .disabled(item.disabled)
                        .track_focus(&focus)
                        .tab_stop(focus.tab_stop)
                        .accessibility_label(item.label.clone())
                        .on_change(move |next, _, window, cx| {
                            let mut values = current.clone();

                            if next == CheckboxState::Checked {
                                values.push(value.clone());
                            } else {
                                values.retain(|other| other != &value);
                            }

                            if let Some(handler) = &on_change {
                                handler(&values, window, cx);
                            }
                        }),
                    item,
                    look,
                    &fade,
                    cx,
                )
                .into_any_element()
            } else {
                tile(
                    Radio::new(id)
                        .checked(is_checked)
                        .disabled(item.disabled)
                        .track_focus(&focus)
                        .tab_stop(focus.tab_stop)
                        .accessibility_label(item.label.clone())
                        .set_position(index + 1, count)
                        .on_change(move |_, _, window, cx| {
                            if let Some(handler) = &on_change {
                                handler(std::slice::from_ref(&value), window, cx);
                            }
                        }),
                    item,
                    look,
                    &fade,
                    cx,
                )
                .into_any_element()
            });
        }

        let mut rows = Vec::new();

        while !tiles.is_empty() {
            let mut row: Vec<AnyElement> = tiles.drain(..columns.min(tiles.len())).collect();

            while row.len() < columns {
                row.push(div().flex_1().min_w_0().into_any_element());
            }

            rows.push(div().flex().children(row));
        }

        let is_multiple = self.multiple;

        div()
            .id(self.id)
            .role(if is_multiple {
                Role::Group
            } else {
                Role::RadioGroup
            })
            .when_some(self.label, |group, label| group.aria_label(label))
            .flex()
            .flex_col()
            .border_t_1()
            .border_l_1()
            .border_color(colors.line_strong)
            .on_key_down(
                roving.on_key_down(Arrows::Grid { columns }, move |index, window, cx| {
                    let is_new = chosen.first() != Some(&values[index]);

                    if let (Some(handler), false, true) = (&on_arrow, is_multiple, is_new) {
                        handler(std::slice::from_ref(&values[index]), window, cx);
                    }
                }),
            )
            .children(rows)
    }
}

struct Look<'a> {
    aspect: f32,
    colors: &'a Colors,
    icon_size: Pixels,
    is_checked: bool,
    is_icon_only: bool,
    is_locked: bool,
    shows_focus: bool,
}

/// One joined cell. Its right and bottom borders are two lines of the grid, the container and the
/// neighbours draw the others, and the ring of a focused tile is drawn over all four.
fn tile<E>(root: E, item: TileItem, look: Look, fade: &Fade, cx: &App) -> E
where
    E: Styled + InteractiveElement + StatefulInteractiveElement + ParentElement + IntoElement,
{
    let colors = look.colors;
    let density = cx.theme().density;
    let is_on_filled = look.is_icon_only && look.is_checked;
    let rest = Tint {
        background: if is_on_filled {
            colors.primary
        } else if look.is_checked {
            colors.surface_pressed
        } else {
            colors.bg
        },
        border: colors.line_strong,
        text: if is_on_filled {
            colors.on_primary
        } else {
            colors.ink
        },
    };
    let hover = Tint {
        background: if item.disabled {
            rest.background
        } else if is_on_filled {
            colors.primary_hover
        } else if look.is_checked {
            colors.surface_pressed
        } else {
            colors.surface_hover
        },
        ..rest
    };
    let shown = fade.shown([rest, hover, hover]);
    let picture = match item.picture {
        Some(Picture::Icon(icon)) => Some(
            div()
                .text_color(if is_on_filled {
                    colors.on_primary
                } else {
                    colors.ink
                })
                .child(Icon::new(icon).size(look.icon_size))
                .into_any_element(),
        ),
        Some(Picture::Image(source)) => Some(
            img(source)
                .size_full()
                .object_fit(ObjectFit::Cover)
                .into_any_element(),
        ),
        Some(Picture::Preview(preview)) => {
            Some(div().size_full().child(preview).into_any_element())
        }
        None => None,
    };

    root.relative()
        .flex()
        .flex_1()
        .min_w_0()
        .border_r_1()
        .border_b_1()
        .border_color(shown.border)
        .text_color(shown.text)
        .bg(shown.background)
        .font_family(tokens::FONT_SANS)
        .text_size(density.text_size())
        .line_height(px(20.0))
        .when(!item.disabled && !look.is_locked, |tile| {
            fade.track(tile).cursor_pointer()
        })
        .when(!item.disabled && look.is_locked, |tile| tile.cursor_default())
        .when(item.disabled, |tile| {
            tile.opacity(0.45).cursor(CursorStyle::OperationNotAllowed)
        })
        .map(|tile| {
            if look.is_icon_only {
                tile.flex_col().child(
                    div()
                        .flex()
                        .items_center()
                        .justify_center()
                        .w_full()
                        .aspect_ratio(1.0)
                        .children(picture),
                )
            } else {
                tile.flex_col()
                    .gap(tokens::SPACE_2)
                    .p(tokens::SPACE_3)
                    .child(
                        div()
                            .relative()
                            .w_full()
                            .overflow_hidden()
                            .border_1()
                            .border_color(colors.line)
                            .bg(colors.surface)
                            .text_color(colors.ink_muted)
                            // CSS applies the ratio to the box inside the border.
                            .child(
                                div()
                                    .flex()
                                    .items_center()
                                    .justify_center()
                                    .w_full()
                                    .aspect_ratio(look.aspect)
                                    .children(picture),
                            )
                            .when(look.is_checked, |picture| {
                                picture.child(
                                    div()
                                        .absolute()
                                        .top(tokens::SPACE_1)
                                        .right(tokens::SPACE_1)
                                        .flex()
                                        .items_center()
                                        .justify_center()
                                        .size(px(20.0))
                                        .bg(colors.primary)
                                        .text_color(colors.on_primary)
                                        .child(Icon::new(IconName::Check).size(px(14.0))),
                                )
                            }),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(px(2.0))
                            .min_w_0()
                            .child(div().font_weight(FontWeight::MEDIUM).child(item.label))
                            .children(item.description.map(|description| {
                                div()
                                    .text_color(colors.ink_muted)
                                    .text_size(px(13.0))
                                    .line_height(px(18.0))
                                    .child(description)
                            })),
                    )
            }
        })
        .when(look.shows_focus, |tile| {
            tile.child(cell_ring(Edges::all(true), cx))
        })
}
