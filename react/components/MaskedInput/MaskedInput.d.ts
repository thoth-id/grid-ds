export interface MaskedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'value' | 'defaultValue' | 'onChange'>, FieldProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  /** `0` digit, `A` letter, `*` letter or digit; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: string | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string, formatted: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}
export declare function MaskedInput(props: MaskedInputProps): React.ReactElement;
