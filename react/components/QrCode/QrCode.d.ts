export interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  className?: string;
}
export declare function QrCode(props: QrCodeProps): React.ReactElement;
