export interface FormFieldRenderProps {
  value: unknown;
  onChange: (valueOrEvent: unknown) => void;
  onBlur: () => void;
  /** Visible error message, if any */
  error?: string;
  id: string;
  name: string;
  disabled?: boolean;
  invalid: boolean;
  /** Id of the hint or error text, for `aria-describedby` */
  describedBy?: string;
}

export interface FormFieldProps {
  name: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  rules?: FormRules;
  id?: string;
  disabled?: boolean;
  /** A render function, or one Grid control (Input, Textarea, Select, NativeSelect, Combobox, Checkbox, Switch, RadioGroup, SegmentedControl, Slider, NumberInput, MultiSelect, DatePicker, TimePicker, MaskedInput, CpfInput, CnpjInput, PhoneInput, CepInput) */
  children: ((field: FormFieldRenderProps) => React.ReactNode) | React.ReactElement;
}
export declare function FormField(props: FormFieldProps): React.ReactElement;
