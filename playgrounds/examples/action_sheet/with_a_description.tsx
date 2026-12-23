import { ActionSheet, Button } from '@thoth-dev/grid-ds'

export default function WithADescription() {
  return (
    <ActionSheet
      actions={[
        { label: 'Edit profile', icon: 'edit' },
        { label: 'Sign out', icon: 'logout', tone: 'danger' }
      ]}
      cancelLabel="Stay signed in"
      description="Signing out ends the session on this device."
      title="Profile options"
    >
      <ActionSheet.Trigger>
        <Button>More options</Button>
      </ActionSheet.Trigger>
    </ActionSheet>
  )
}
