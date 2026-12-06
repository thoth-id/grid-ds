export interface PadProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'children'> {
  label: React.ReactNode;
  shortcut?: string;
  meta?: React.ReactNode;
  icon?: IconName;
  active?: boolean;
  progress?: number;
  selected?: boolean;
  disabled?: boolean;
  onTrigger?: () => void;
  onSelect?: () => void;
}
export declare function Pad(props: PadProps): React.ReactElement;

export interface PadGridProps {
  label: string;
  minWidth?: number;
  className?: string;
  children?: React.ReactNode;
}
export declare function PadGrid(props: PadGridProps): React.ReactElement;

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

export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'press' | 'latch' | 'hold') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
export declare function HoldButton(props: HoldButtonProps): React.ReactElement;
