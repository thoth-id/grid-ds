# QrCode

Group: Payments

Import: `import { QrCode } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface QrCodeProps {
  className?: string;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  value: string;
}
```

A QR code drawn as one SVG path, with no dependency. Byte mode (UTF-8), error correction level M, versions 1 to 15 (up to 412 bytes), all 8 masks scored, quiet zone of 4 modules. Pix payloads fit in versions 5 to 12.

- `value` (string), `size` (px, quiet zone included, default 192), `label` (accessible name, default "QR code").
- Renders `role="img"` with an `aria-label`. A value that is empty or longer than 412 bytes renders a danger box with `role="alert"` instead.
- Colours are fixed (#111 on #fff) on purpose: scanners expect dark modules on a light square, and `--gds-ink` on `--gds-bg` would invert in the dark theme. In dark mode it shows as a white tile.
- Text: `pix.qr.label`, `pix.qr.error`.

Do: keep the tile at 160px or more and leave the quiet zone as it is.
Don't: recolour the modules or put a logo over them.
