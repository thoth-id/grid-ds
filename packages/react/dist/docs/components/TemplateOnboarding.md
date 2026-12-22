# TemplateOnboarding

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a first-run flow in the App or Product variant: a `Stepper` over a card with one step at a time (workspace name, teammate invites, integrations, done), and Back, Skip and Next in the card footer.

Uses `Stepper`, `Input`, `Input.MultiSelect` (creatable, for email chips), `Input.Checkbox` with `options` and `layout="cells"`, `DataList`, `Button`. The preview is wrapped in `GridProvider` with `Grid.strings.ptBR`.

- State lives in the parent, so Back and a click on a completed step keep what was typed.
- Validation runs on Next and shows the message under the field; it clears as the value becomes valid. Skip moves on without validating optional steps.
- The done screen summarises the choices and offers three next actions.

Do: make only the first step required and let people skip the rest.
Don't: let later steps be clicked in the Stepper; write errors that say what to fix.
