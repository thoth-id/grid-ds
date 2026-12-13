export interface DialogProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode | ((close: () => void) => React.ReactNode);
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  alert?: boolean;
  width?: number | string;
  children?: React.ReactNode;
}
export declare function Dialog(props: DialogProps): React.ReactElement;
