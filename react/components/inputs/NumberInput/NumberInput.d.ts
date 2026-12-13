export interface NumberInputProps extends FieldProps {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  id?: string;
}
export declare function NumberInput(props: NumberInputProps): React.ReactElement;
