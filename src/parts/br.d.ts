export interface MaskedInputProps extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange'> {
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

export interface DocumentInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** When the error appears: after the field loses focus (default) or as soon as the number is complete */
  validateOn?: 'blur' | 'change';
  onValidChange?: (valid: boolean) => void;
}
export type CpfInputProps = DocumentInputProps;
export declare function CpfInput(props: CpfInputProps): React.ReactElement;
export type CnpjInputProps = DocumentInputProps;
export declare function CnpjInput(props: CnpjInputProps): React.ReactElement;

export interface PhoneInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
}
export declare function PhoneInput(props: PhoneInputProps): React.ReactElement;

export interface CepInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Called once the eighth digit is typed or pasted. `cep` is the 8 digits */
  onComplete?: (cep: string, formatted: string) => void;
}
export declare function CepInput(props: CepInputProps): React.ReactElement;

export declare function isCpf(value: string): boolean;
/** Accepts the numeric CNPJ and the alphanumeric one */
export declare function isCnpj(value: string): boolean;
export declare function formatCpf(value: string): string;
export declare function formatCnpj(value: string): string;
export declare function formatPhone(value: string): string;
export declare function formatCep(value: string): string;
