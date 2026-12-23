use gpui::IntoElement;
use grid_gpui::{ActionSheet, ActionTone, Button, IconName, SheetAction};

pub fn example() -> impl IntoElement {
    ActionSheet::new("profile", "Profile options")
        .description("Signing out ends the session on this device.")
        .cancel_label("Stay signed in")
        .actions([
            SheetAction::new("Edit profile").icon(IconName::Edit),
            SheetAction::new("Sign out")
                .icon(IconName::Logout)
                .tone(ActionTone::Danger),
        ])
        .trigger(Button::new("profile-options", "More options"))
}
