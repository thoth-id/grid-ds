export interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  href?: string;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}
export interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}
export declare function TabBar(props: TabBarProps): React.ReactElement;

export interface AppBarAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}
export interface AppBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: AppBarAction[];
  large?: boolean;
  scrollRef?: React.RefObject<HTMLElement>;
  className?: string;
}
export declare function AppBar(props: AppBarProps): React.ReactElement;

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
