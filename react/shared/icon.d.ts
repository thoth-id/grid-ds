/** Short Grid names, any name of the icon font list (`iconNames`), or any other Material Symbols name such as 'download' or 'mic'. */
export type IconName = /* @icon-names */ (string & {});

export interface IconProps {
  name: IconName;
  /** Font size in px. Default 16 */
  size?: number;
  className?: string;
}

/** The names that autocomplete: the short Grid names and the ones in the icon font list of `core/base.css`. */
export declare const iconNames: readonly IconName[];

/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
export declare function Icon(props: IconProps): React.ReactElement;
