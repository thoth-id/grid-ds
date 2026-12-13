export type InputMaskName = 'cpf' | 'cnpj' | 'phone' | 'cep';
export type InputMaskProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  /** `0` digit, `A` letter, `*` letter or digit; any other character is a fixed separator. A function picks the mask from the raw value. A name picks a preset. */
  mask: InputMaskName | (string & {}) | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}, InputTextNative>;
export declare const InputMask: React.ForwardRefExoticComponent<InputMaskProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Mask: typeof InputMask }
