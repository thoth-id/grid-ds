import type { MaskDefinition } from '../../core/lib/masks';
import { React } from './react';

// The masks a GridProvider registers by name. Each definition is read by the mask helpers in core/lib/masks.
type MasksRegistry = Record<string, MaskDefinition>;

const MasksCtx = React.createContext<MasksRegistry | null>(null);

export type { MasksRegistry };
export { MasksCtx };
