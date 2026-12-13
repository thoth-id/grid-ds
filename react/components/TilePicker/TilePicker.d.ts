export interface TileItem {
  value: string;
  label: string;
  description?: React.ReactNode;
  icon?: IconName;
  image?: string;
  preview?: React.ReactNode;
  disabled?: boolean;
}
interface TilePickerBase {
  items: TileItem[];
  label: string;
  columns?: number;
  minWidth?: number;
  aspect?: string;
  size?: 'sm' | 'md';
  className?: string;
}
export interface TilePickerRadioProps extends TilePickerBase {
  type?: 'radio';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
export interface TilePickerCheckboxProps extends TilePickerBase {
  type: 'checkbox';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}
export type TilePickerProps = TilePickerRadioProps | TilePickerCheckboxProps;
export declare function TilePicker(props: TilePickerProps): React.ReactElement;
