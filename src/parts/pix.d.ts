export interface PixPayloadArgs {
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string;
  /** Receiver name, up to 25 characters after removing accents. */
  name: string;
  /** Receiver city, up to 15 characters after removing accents. */
  city: string;
  /** Omit for a code where the payer types the amount. */
  amount?: number | string;
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string;
  description?: string;
}
/** Builds a static Pix "copia e cola" string. Throws an Error when a field is missing or too long. */
export declare function pixPayload(args: PixPayloadArgs): string;
/** CRC16-CCITT-FALSE as 4 uppercase hex digits. */
export declare function pixCrc16(text: string): string;

export interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  className?: string;
}
export declare function QrCode(props: QrCodeProps): React.ReactElement;

export interface PixPaymentProps {
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  name?: string;
  city?: string;
  amount?: number | string;
  txid?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: Date | number | string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: Date | number | string;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: 'waiting' | 'paid' | 'expired';
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
  /** QR size in px. Defaults to 192. */
  size?: number;
  className?: string;
}
export declare function PixPayment(props: PixPaymentProps): React.ReactElement;
