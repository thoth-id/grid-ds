export interface AlertDialogProps {
  title: React.ReactNode;
  description: React.ReactNode;
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onAction?: () => void | Promise<unknown>;
  width?: number | string;
  children?: React.ReactNode;
}
export declare function AlertDialog(props: AlertDialogProps): React.ReactElement;
