# Input.OTP

Group: Forms

Import: `import { InputOTP } from '@thoth-dev/grid-ds';`

Also exported as `InputOTP`.

One square cell per character of a code, joined, in IBM Plex Mono.

- `length` (6), `groupSize` to split with a dash (3 gives 123-456), `value`/`defaultValue`, `onValueChange(code)`, `onComplete(code)`.
- `pattern`: `numeric` (default) or `alphanumeric`. Paste fills every cell; Backspace goes back.
- `name` submits the code through a hidden input. `locked` keeps focus and selection but ignores typing and paste. `ref` points to the first cell.
- Tab stops on the filled cells and the first empty one, then leaves the field.
- The first cell has `autocomplete="one-time-code"`, so phones offer the SMS code.

Do: submit automatically on `onComplete`.
Don't: use for passwords.
