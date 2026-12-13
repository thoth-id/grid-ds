export interface MenubarMenu { label: string; items: MenuItem[] }
export interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}
export declare function Menubar(props: MenubarProps): React.ReactElement;
