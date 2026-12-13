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
