export interface MultiSelectOption { value: string; label: string; disabled?: boolean }
export interface MultiSelectProps extends FieldProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function MultiSelect(props: MultiSelectProps): React.ReactElement;
