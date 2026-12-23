use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Task, Window};
use grid_gpui::{DownloadButton, DownloadOutcome};

struct Report {
    attempts: u32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Report { attempts: 0 }).into()
}

impl Render for Report {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        DownloadButton::new("report")
            .label("Annual report")
            .error_text("Could not get the report")
            .on_download(move |_, cx| {
                let attempts = view.update(cx, |report, _| {
                    report.attempts += 1;
                    report.attempts
                });

                Task::ready(if attempts % 2 == 1 {
                    DownloadOutcome::Failed
                } else {
                    DownloadOutcome::Saved
                })
            })
    }
}
