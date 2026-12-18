use gpui::{App, Result};
use std::borrow::Cow;

const FILES: [&[u8]; 8] = [
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-sans-400.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-sans-500.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-sans-600.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-sans-400-italic.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-mono-400.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-mono-500.ttf"),
    include_bytes!("../../../shared/fonts/ibm-plex/ibm-plex-mono-600.ttf"),
    include_bytes!("../../../shared/fonts/material-symbols/material-symbols-sharp.ttf"),
];

pub(crate) fn load(cx: &App) -> Result<()> {
    cx.text_system()
        .add_fonts(FILES.into_iter().map(Cow::Borrowed).collect())
}
