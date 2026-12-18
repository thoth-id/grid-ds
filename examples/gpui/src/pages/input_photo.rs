use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputPhoto, PickedFile, tokens};
use std::path::PathBuf;

const WIDTH: usize = 320;
const HEIGHT: usize = 240;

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

/// A landscape drawn into a BMP in the temp folder, so the page needs no image file.
fn sample() -> Option<PickedFile> {
    let color = |x: usize, y: usize| -> [u8; 3] {
        let (dx, dy) = (x as f32 - 235.0, y as f32 - 65.0);
        let slope = (y as f32 - 95.0) * 90.0 / 70.0;

        if dx * dx + dy * dy < 25.0 * 25.0 {
            [0xe9, 0xd9, 0xa6]
        } else if y >= 165 {
            [0x6f, 0x8a, 0x74]
        } else if y >= 95 && (x as f32 - 90.0).abs() <= slope {
            [0x4d, 0x66, 0x52]
        } else {
            [0xb8, 0xc7, 0xd6]
        }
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
            let [red, green, blue] = color(x, y);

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
                        .label("Documento")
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
