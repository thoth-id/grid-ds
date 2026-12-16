# 0004. Unform-style Form with createForm and Standard Schema

- Status: Accepted
- Date: 2026-12-13

## Context

The first Form needed a `FormField` around every control and kept all values in one state object, so each keystroke re-rendered the whole form. The `Input.*` API (a `name` on every variation) makes the wrapper redundant. Typed forms were also wanted, with the submitted values shaped like the API JSON and no dependency in Grid.

## Decision

- A field registers itself in the enclosing `Form` by `name` through context. The registration lives once in `inputField` (`packages/react/src/shared/input.ts`), which wraps the render function of every `Input` variation; custom widgets use `useField(name)`. The value lives in the field. The form keeps per-field entries and reads values when it validates, submits, resets or runs `setValue`; each field re-renders only for its own error, checking and submitting state.
- Names are nested (`endereco.cidade`, `telefones[0].numero`) through `Form.Scope` and `Form.List`; values submit nested.
- `createForm(schema)` returns `Form`, `Input`, `Scope`, `List`, `Submit`, `Reset`, `Error` and `useField`, typed from the schema. The schema is an object in code, a JSON import, or a Standard Schema v1 object. The Standard Schema interface is copied into `forms.d.ts`, so Grid has no dependency.
- Per-field rules come from the Input props (`required`, `min`, `max`, `minLength`, `maxLength`, async `validate`) or the schema; the form has `validate(values)` for cross-field checks.
- `FormField`, `FormSubmit`, `FormReset` and `FormError` are removed; the last three are `Form.Submit`, `Form.Reset` and `Form.Error`.

## Consequences

- Breaking: `FormField`, `FormSubmit`, `FormReset` and `FormError` and `useFormContext` are gone, with no alias. Migrate by moving each `rules` to props on an `Input.X` with the same `name` (`required`, `minLength`, `validate`...), `FormSubmit` to `Form.Submit`, `FormReset` to `Form.Reset`, `FormError` to `Form.Error`; field names with dots or brackets now mean nested values.
- Fewer components and no re-render of the tree per keystroke. A variation not wrapped by `inputField` (or a plain element) does not bind; custom widgets need `useField`.
- JSON schemas cannot give value types (TypeScript widens their strings), only names; `FormTyped<V>` restores the values type.
- Rejected: `register()` style like react-hook-form, which spreads props on every field and ties the API to refs and a spread.
- Rejected: a dependency on zod or another validator. Standard Schema gives the same validation with any of them and no dependency.
