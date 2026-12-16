# DownloadButton

Group: Actions

Import: `import { DownloadButton } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DownloadButtonProps {
  /** Idle label, default "Download" */
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  errorText?: string;
  filename?: string;
  /** URL to save. Use with `filename` */
  href?: string;
  /** 0 to 100 while working */
  progress?: number;
  size?: ButtonProps['size'];
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  tone?: ButtonProps['tone'];
  variant?: ButtonProps['variant'];
  /**
   * Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself.
   * Reject to show the error and a retry
   */
  onDownload?: () => Promise<Blob | string | void>;
}
```

A button that saves a file and shows what happened.

- `href` + `filename` saves a URL. `onDownload` returns a promise of a `Blob` (saved through an object URL and a temporary link), a URL string, or nothing if you saved it yourself.
- States: idle (download icon, optional `sizeLabel` such as "PDF, 1.2 MB"), working (spinner, or a bar and percentage when `progress` is 0 to 100), done (check icon and "Downloaded" for 2 seconds, announced), error (danger text and "Retry").
- `variant`, `tone`, `size`, `disabled` work as on Button. `children` is the idle label.
- `errorText` replaces "Download failed".

Do: put the file type and size in `sizeLabel` for large files.
Don't: reject with details people must read; log them and keep the message short.
