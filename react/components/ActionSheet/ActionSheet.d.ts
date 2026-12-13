export interface ActionSheetAction {
  label: string;
  icon?: IconName;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}
export interface ActionSheetProps {
  title?: string;
  label?: string;
  description?: React.ReactNode;
  actions: ActionSheetAction[];
  cancelLabel?: string;
  onSelect?: (action: ActionSheetAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  contained?: boolean;
  className?: string;
}
export declare function ActionSheet(props: ActionSheetProps): React.ReactElement;
