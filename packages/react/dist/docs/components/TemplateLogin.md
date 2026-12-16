# TemplateLogin

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a sign-in screen: a square panel centred on the page with email, password, "Remember me", a forgot-password link, a primary button, an SSO button and an error state.

Uses `Input.Email`, `Input.Password`, `Input.Checkbox`, `Button`, `Alert` and the `gds-sep` rule. The preview opens on the error state: a wrong password shows the danger `Alert`, an empty email shows a field error.

Do: say what to do in the error text, and keep the primary button full width.
Don't: colour the panel or add decoration; the page stays neutral.
