export type MenuItem =
  | { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; danger?: boolean; disabled?: boolean; type?: undefined }
  | { type: 'separator' }
  | { type: 'label'; label: string };
export interface DropdownMenuProps {
  items: MenuItem[];
  label?: string;
  icon?: IconName;
  'aria-label'?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}
export declare function DropdownMenu(props: DropdownMenuProps): React.ReactElement;
