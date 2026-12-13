export interface BottomSheetProps {
  title?: string;
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  snapPoints?: Array<string | number>;
  snap?: number;
  defaultSnap?: number;
  onSnapChange?: (index: number) => void;
  trigger?: React.ReactElement;
  footer?: React.ReactNode | ((close: () => void) => React.ReactNode);
  hideClose?: boolean;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode | ((close: () => void) => React.ReactNode);
}
export declare function BottomSheet(props: BottomSheetProps): React.ReactElement;
