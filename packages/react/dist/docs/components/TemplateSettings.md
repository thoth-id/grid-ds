# TemplateSettings

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a settings page: `Tabs`, then sections with a label column on the left and fields on the right, `Input.Switch` rows for notifications and a danger zone whose `tone="danger"` button opens a confirm `Dialog`.

Uses `AppShell`, `PageHeader`, `Tabs`, `Input`, `Input.Select` (`native`), `Input.Switch`, `Button` and `Dialog`. The `gds-h3` title and a muted line describe each section; the columns stack under 700px.

Do: end the page with Save and Cancel, and keep the danger zone last.
Don't: apply a switch silently when others in the page need Save; say which ones apply now.
