use super::{matrix, still};
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{FileProgress, InputFile, PickedFile, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        documents: vec![
            PickedFile::new("Company-charter.pdf", 1240 * 1024),
            PickedFile::new("Proof-of-address.pdf", 380 * 1024),
            PickedFile::new("Balance-sheet-2025.pdf", 2900 * 1024),
        ],
        logo: Vec::new(),
        attachment: vec![PickedFile::new("Commercial-proposal.pdf", 860 * 1024)],
    })
    .into()
}

struct Page {
    documents: Vec<PickedFile>,
    logo: Vec<PickedFile>,
    attachment: Vec<PickedFile>,
}

fn on_change(
    page: Entity<Page>,
    set: fn(&mut Page, Vec<PickedFile>),
) -> impl Fn(&Vec<PickedFile>, &mut Window, &mut App) + 'static {
    move |files, _, cx| {
        let files = files.clone();

        page.update(cx, |page, cx| {
            set(page, files);
            cx.notify();
        });
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div()
            .flex()
            .flex_col()
            .w(px(520.0))
            .gap(tokens::SPACE_6)
            .child(
                InputFile::new("documents")
                    .label("Supporting documents")
                    .hint("PDF or PNG, up to 5 MB each, 4 files at most.")
                    .multiple(true)
                    .accept([".pdf", "image/png"])
                    .max_size(5 * 1024 * 1024)
                    .max_files(4)
                    .value(self.documents.clone())
                    .progress("Proof-of-address.pdf", FileProgress::uploading(64.0))
                    .progress("Company-charter.pdf", FileProgress::done())
                    .progress("Balance-sheet-2025.pdf", FileProgress::failed().message("Upload failed"))
                    .on_value_change(on_change(page.clone(), |page, files| page.documents = files)),
            )
            .child(
                InputFile::new("logo")
                    .label("Logo")
                    .hint("Images up to 2 MB.")
                    .accept(["image/*"])
                    .max_size(2 * 1024 * 1024)
                    .default_rejected([
                        "banner-hero.png: larger than 2.0 MB",
                        "manual.pdf: file type not accepted",
                    ])
                    .value(self.logo.clone())
                    .on_value_change(on_change(page.clone(), |page, files| page.logo = files)),
            )
            .child(
                InputFile::new("attachment")
                    .label("Attachment")
                    .button(true)
                    .value(self.attachment.clone())
                    .on_value_change(on_change(page, |page, files| page.attachment = files)),
            )
            .child(
                InputFile::new("signed")
                    .label("Signed contract")
                    .hint("Locked after signing.")
                    .locked(true)
                    .value([PickedFile::new("Signed-contract.pdf", 512 * 1024)]),
            )
    }
}

const FILLED: [&str; 2] = ["empty", "filled"];
const STATES: [&str; 4] = ["default", "error", "locked", "disabled"];

fn proposal(filled: bool) -> Vec<PickedFile> {
    if filled {
        vec![PickedFile::new("Proposal.pdf", 860 * 1024)]
    } else {
        Vec::new()
    }
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&FILLED, &["dropzone", "button"], cx, |layout, fill| {
                div()
                    .w(px(300.0))
                    .child(
                        InputFile::new(("layout", layout * 2 + fill))
                            .button(layout == 1)
                            .value(proposal(fill == 1)),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&FILLED, &STATES, cx, |state, fill| {
                div()
                    .w(px(300.0))
                    .child(
                        InputFile::new(("state", state * 2 + fill))
                            .value(proposal(fill == 1))
                            .when(state == 1, |file| file.error("Something is wrong."))
                            .locked(state == 2)
                            .disabled(state == 3),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
