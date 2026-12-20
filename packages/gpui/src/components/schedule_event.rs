use super::Tone;
use crate::core::schedule::{DateTime, Span};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, Pixels, SharedString, px};

/// What a schedule view shows at a time. The app owns the list and keeps it up to date from
/// `on_event_change` and `on_create`.
#[derive(Clone, Debug)]
pub struct ScheduleEvent {
    pub id: SharedString,
    pub title: SharedString,
    pub start: DateTime,
    /// Without one, the event is as long as its start. For an all-day event, the last day it
    /// covers.
    pub end: Option<DateTime>,
    pub all_day: bool,
    /// Shown under the title in tall events and in an agenda.
    pub location: Option<SharedString>,
    /// The column of a day view, and a detail of an agenda row.
    pub resource_id: Option<SharedString>,
    /// The word of the status badge of an agenda and of the screen reader label. Default: a text
    /// for the tone.
    pub status: Option<SharedString>,
    /// `Neutral` is confirmed, `Warning` is pending and `Danger` is cancelled and struck through.
    pub tone: Tone,
}

impl ScheduleEvent {
    pub fn new(
        id: impl Into<SharedString>,
        title: impl Into<SharedString>,
        start: DateTime,
    ) -> Self {
        Self {
            id: id.into(),
            title: title.into(),
            start,
            end: None,
            all_day: false,
            location: None,
            resource_id: None,
            status: None,
            tone: Tone::Neutral,
        }
    }

    pub fn all_day(mut self, all_day: bool) -> Self {
        self.all_day = all_day;
        self
    }

    pub fn end(mut self, end: DateTime) -> Self {
        self.end = Some(end);
        self
    }

    pub fn location(mut self, location: impl Into<SharedString>) -> Self {
        self.location = Some(location.into());
        self
    }

    pub fn resource_id(mut self, resource_id: impl Into<SharedString>) -> Self {
        self.resource_id = Some(resource_id.into());
        self
    }

    pub fn status(mut self, status: impl Into<SharedString>) -> Self {
        self.status = Some(status.into());
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub(crate) fn span(&self) -> Span {
        Span::new(self.start, self.end, self.all_day)
    }

    /// Returns the word for a screen reader or a badge. A confirmed event has one only where
    /// `confirmed` asks for it.
    pub(crate) fn status_text(&self, confirmed: bool, cx: &App) -> Option<SharedString> {
        match (&self.status, self.tone) {
            (Some(status), _) => Some(status.clone()),
            (None, Tone::Warning) => Some(cx.text(Text::SchedulePending)),
            (None, Tone::Danger) => Some(cx.text(Text::ScheduleCancelled)),
            (None, _) => confirmed.then(|| cx.text(Text::ScheduleConfirmed)),
        }
    }

    /// Pending and cancelled events carry an icon as well as a colour.
    pub(crate) fn icon(&self) -> Option<IconName> {
        match self.tone {
            Tone::Warning => Some(IconName::Schedule),
            Tone::Danger => Some(IconName::Cancel),
            _ => None,
        }
    }
}

/// A column of a day view, such as a professional, a room or a chair.
#[derive(Clone, Debug)]
pub struct ScheduleResource {
    pub id: SharedString,
    pub name: SharedString,
    /// A second line under the name, such as a specialty.
    pub sub: Option<SharedString>,
}

impl ScheduleResource {
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            sub: None,
        }
    }

    pub fn sub(mut self, sub: impl Into<SharedString>) -> Self {
        self.sub = Some(sub.into());
        self
    }
}

/// The new time of an event that was moved or resized, and of one that was created.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ScheduleChange {
    pub start: DateTime,
    pub end: DateTime,
    pub resource_id: Option<SharedString>,
}

/// Minutes per slot of a time grid. Events snap to it.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ScheduleSlot {
    Quarter,
    #[default]
    Half,
    Hour,
}

impl ScheduleSlot {
    pub(crate) fn minutes(self) -> i32 {
        match self {
            Self::Quarter => 15,
            Self::Half => 30,
            Self::Hour => 60,
        }
    }

    pub(crate) fn height(self) -> Pixels {
        match self {
            Self::Quarter => px(18.0),
            Self::Half => px(28.0),
            Self::Hour => px(44.0),
        }
    }
}
