import type { GridStrings } from '../../../core/lib/i18n';
import type { MaskDefinition } from '../../../core/lib/masks';
import { MasksCtx } from '../../shared/brazil';
import { StringsCtx } from '../../shared/i18n';
import { React, h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface GridProviderProps {
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>;
  /** BCP 47 tag used by date, number and chart components that have no locale prop of their own, e.g. 'pt-BR'. */
  locale?: string;
  /** Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`. A nested provider adds to its parent's. */
  masks?: Record<string, MaskDefinition>;
  children?: ReactNode;
}

function GridProvider(p: GridProviderProps): ReactElement {
  const value = React.useMemo(() => ({ strings: p.strings || null, locale: p.locale }), [p.strings, p.locale]);
  const parent = React.useContext(MasksCtx);
  const masks = React.useMemo(() => p.masks ? { ...parent, ...p.masks } : parent, [p.masks, parent]);
  return h(MasksCtx.Provider, { value: masks }, h(StringsCtx.Provider, { value: value }, p.children));
}

export { GridProvider };
