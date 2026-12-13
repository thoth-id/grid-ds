export interface ComboboxProps extends FieldProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  defaultQuery?: string;
  id?: string;
}
export declare function Combobox(props: ComboboxProps): React.ReactElement;
