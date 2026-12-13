export type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputAffixProps & {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}, InputTextNative>;
export declare const InputNumber: React.ForwardRefExoticComponent<InputNumberProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Number: typeof InputNumber }
