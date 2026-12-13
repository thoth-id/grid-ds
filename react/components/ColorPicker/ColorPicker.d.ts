export interface ColorPickerProps extends FieldProps {
  /** #rrggbb */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  presets?: string[];
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function ColorPicker(props: ColorPickerProps): React.ReactElement;
