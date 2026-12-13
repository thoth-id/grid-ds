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
