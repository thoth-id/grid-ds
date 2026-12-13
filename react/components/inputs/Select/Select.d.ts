export interface SelectOption { value: string; label: string; disabled?: boolean }
export interface SelectProps extends FieldProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function Select(props: SelectProps): React.ReactElement;
