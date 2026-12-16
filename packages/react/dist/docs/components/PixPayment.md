# PixPayment

Group: Payments

Import: `import { PixPayment } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PixPaymentProps {
  amount?: number | string;
  city?: string;
  className?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: PixPaymentTime;
  name?: string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: PixPaymentTime;
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  /** QR size in px. Defaults to 192. */
  size?: number;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: PixPaymentStatus;
  txid?: string;
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
}
```

Everything a payer needs to pay with Pix: amount, QR code, the "copia e cola" code with a Copy button, a countdown and the payment status. Also exports `pixPayload(args)`, which builds the static BR Code string (BCB EMV spec, CRC16-CCITT-FALSE), and `pixCrc16(text)`.

- Code: `payload` (a ready string) or the fields `pixKey`, `name`, `city`, `amount`, `txid`, `description` (the Pix key is `pixKey` because `key` is reserved by React). `pixPayload` throws an `Error` with a clear message on a missing or invalid field. Name and city lose their accents, become upper case and are cut at 25 and 15 characters. The txid is 1 to 25 letters or digits (`***` when none); key and description take 99 characters together. A bad field makes the component show a danger `Alert` instead.
- `amount` (number or numeric string) is rounded once to cents, then shown in R$ (pt-BR) and written to the code; leave it out when the payer types the value.
- `size`: QR size in px (default 192).
- `expiresAt` (Date, ms or ISO string) shows the countdown as mm:ss in Mono and ends the code at zero; `onExpire` fires once. `now` fixes the clock and stops the timer (tests, still previews).
- `status`: `waiting` (default, Spinner and "Waiting for payment"), `paid` (success `Alert`), `expired` (warning `Alert` with "Generate new code", which calls `onRegenerate`). Without `status`, the code expires when the countdown reaches zero.
- Copy uses `navigator.clipboard` with a fallback, shows "Copied" for 1.5s, announces it politely and calls `onCopy(payload)`.
- Below 520px of width the QR stacks above the details.
- Text: `pix.title`, `.amount`, `.expiresIn`, `.waiting`, `.paid`, `.paidHint`, `.expired`, `.expiredHint`, `.regenerate`, `.code.label`, `.copy`, `.copied`, `.steps.title`, `.step1` to `.step3`, `.error`.

Do: show it where the payer chose Pix, and generate a new code with `onRegenerate`.
Don't: show an expired QR; the component replaces it with the warning.
