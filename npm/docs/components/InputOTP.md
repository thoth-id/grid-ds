# InputOTP

Group: Forms

Import: `import { InputOTP } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface InputOTPProps extends FieldProps { length?: number; groupSize?: number; pattern?: 'numeric' | 'alphanumeric'; value?: string; defaultValue?: string; onChange?: (value: string) => void; onComplete?: (value: string) => void; disabled?: boolean; id?: string }
```

One square cell per character of a code, joined, in IBM Plex Mono.

- `length` (6), `groupSize` to split with a dash (3 gives 123-456), `value`/`defaultValue`, `onChange`, `onComplete(code)`.
- `pattern`: `numeric` (default) or `alphanumeric`. Paste fills every cell; Backspace goes back.
- The first cell has `autocomplete="one-time-code"`, so phones offer the SMS code.

Do: submit automatically on `onComplete`.
Don't: use for passwords.
