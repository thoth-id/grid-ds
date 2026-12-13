/** Augment this in your app to list your masks in the IDE: `interface Register { masks: typeof masks }` */
export interface Register {}
export type RegisteredMasks = Register extends { masks: infer M } ? M : {};
export type InputMaskName = keyof RegisteredMasks | 'cpf' | 'cnpj' | 'phone' | 'cep';
export interface MaskDefinition {
  /** `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: string | ((raw: string) => string);
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: Record<string, RegExp>;
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string) => true | string;
  /** Upper-case every letter typed */
  uppercase?: boolean;
}
/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export declare function defineMasks<T extends Record<string, MaskDefinition>>(defs: T): T;
export type InputMaskProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  /** A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A` letter, `*` letter or digit, any other character is a fixed separator. A function picks the mask from the raw value. */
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
