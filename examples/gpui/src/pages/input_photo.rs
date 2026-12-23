use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputPhoto, PickedFile, tokens};
use std::path::PathBuf;

const WIDTH: usize = 640;
const HEIGHT: usize = 480;
const SAMPLES: usize = 4;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    let sample = sample();

    cx.new(|_| Page {
        profile: None,
        document: sample.clone(),
        inspection: sample,
    })
    .into()
}

struct Page {
    profile: Option<PickedFile>,
    document: Option<PickedFile>,
    inspection: Option<PickedFile>,
}

/// The landscape of the React preview, drawn with antialiased edges into a BMP in the temp folder,
/// so the page needs no image file.
fn sample() -> Option<PickedFile> {
    let color = |x: f32, y: f32| -> [f32; 3] {
        let (dx, dy) = (x - 470.0, y - 130.0);
        let slope = (y - 190.0) * 180.0 / 140.0;

        if dx * dx + dy * dy < 50.0 * 50.0 {
            [f32::from(0xe9_u8), f32::from(0xd9_u8), f32::from(0xa6_u8)]
        } else if y >= 330.0 {
            [f32::from(0x6f_u8), f32::from(0x8a_u8), f32::from(0x74_u8)]
        } else if y >= 190.0 && (x - 180.0).abs() <= slope {
            [f32::from(0x4d_u8), f32::from(0x66_u8), f32::from(0x52_u8)]
        } else {
            [f32::from(0xb8_u8), f32::from(0xc7_u8), f32::from(0xd6_u8)]
        }
    };
    let pixel = |x: usize, y: usize| -> [u8; 3] {
        let mut sum = [0.0; 3];

        for sub_y in 0..SAMPLES {
            for sub_x in 0..SAMPLES {
                let at = |index: usize, offset: usize| {
                    index as f32 + (offset as f32 + 0.5) / SAMPLES as f32
                };
                let sample = color(at(x, sub_x), at(y, sub_y));

                for (total, value) in sum.iter_mut().zip(sample) {
                    *total += value;
                }
            }
        }

        sum.map(|total| (total / (SAMPLES * SAMPLES) as f32).round() as u8)
    };
    let pixels = WIDTH * HEIGHT * 3;
    let mut bytes = Vec::with_capacity(54 + pixels);

    bytes.extend(b"BM");
    bytes.extend(((54 + pixels) as u32).to_le_bytes());
    bytes.extend([0; 4]);
    bytes.extend(54_u32.to_le_bytes());
    bytes.extend(40_u32.to_le_bytes());
    bytes.extend((WIDTH as u32).to_le_bytes());
    bytes.extend((HEIGHT as u32).to_le_bytes());
    bytes.extend(1_u16.to_le_bytes());
    bytes.extend(24_u16.to_le_bytes());
    bytes.extend([0; 24]);

    for y in (0..HEIGHT).rev() {
        for x in 0..WIDTH {
            let [red, green, blue] = pixel(x, y);

            bytes.extend([blue, green, red]);
        }
    }

    let path: PathBuf = std::env::temp_dir().join("grid-gallery-photo.bmp");

    std::fs::write(&path, bytes).ok()?;

    PickedFile::from_path(path)
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, Option<PickedFile>),
) -> impl Fn(&Option<PickedFile>, &mut Window, &mut App) + 'static {
    move |photo, _, cx| {
        let photo = photo.clone();

        page.update(cx, |page, cx| {
            set(page, photo);
            cx.notify();
        });
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let column = || div().flex().flex_col().flex_none().w(px(300.0)).gap(tokens::SPACE_4);

        div()
            .flex()
            .flex_wrap()
            .gap(px(24.0))
            .child(
                column().child(
                    InputPhoto::new("profile")
                        .label("Profile photo")
                        .hint("Use the camera of this device.")
                        .value(self.profile.clone())
                        .on_value_change(on_change(page.clone(), |page, photo| page.profile = photo)),
                ),
            )
            .child(
                column().child(
                    InputPhoto::new("document")
                        .label("Document")
                        .value(self.document.clone())
                        .on_value_change(on_change(page.clone(), |page, photo| page.document = photo)),
                ),
            )
            .child(
                column().child(
                    InputPhoto::new("inspection")
                        .label("Inspection photo")
                        .hint("Locked after review.")
                        .locked(true)
                        .value(self.inspection.clone()),
                ),
            )
    }
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["empty", "filled"], &["default", "error", "locked", "disabled"], cx, |state, fill| {
                div()
                    .w(px(280.0))
                    .child(
                        InputPhoto::new(("state", state * 2 + fill))
                            .value(if fill == 1 { sample() } else { None })
                            .when(state == 1, |photo| photo.error("Something is wrong."))
                            .locked(state == 2)
                            .disabled(state == 3),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
