import { audioPan } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { Fader } from '../Fader/Fader';
import { Group } from '../Group/Group';
import { Knob } from '../Knob/Knob';
import { Toggle } from '../Toggle/Toggle';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { h } from '../../shared/react';
import type { MeterValue } from '../Meter/Meter';
import type { ReactElement } from 'react';

export interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}

function ChannelStrip(p: ChannelStripProps): ReactElement {
  const t = useT();
  const vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
  const pan = useControlled(p.pan, p.defaultPan || 0);
  const mute = useControlled(p.muted, !!p.defaultMuted);
  const solo = useControlled(p.solo, !!p.defaultSolo);
  const name = p.label;
  return h('div', { role: 'group', 'aria-label': name, className: cx('gds-strip', mute[0] && 'is-muted', p.className) },
    h('div', { className: 'gds-strip-name', title: name }, name),
    h('div', { className: 'gds-strip-pan' },
      h(Knob, {
        size: 'sm', label: t('strip.pan'), 'aria-label': t('strip.panOf', { name }), min: -100, max: 100, bipolar: true, disabled: p.disabled,
        value: pan[0], format: (v) => audioPan(v, t),
        onChange: (v) => { pan[1](v); if (p.onPanChange) p.onPanChange(v); }
      })),
    h('div', { className: 'gds-strip-fader' },
      h(Fader, {
        label: t('strip.volume', { name }), length: p.length || 160, meter: p.level, disabled: p.disabled,
        meterProps: { thickness: 8, label: t('strip.level', { name }) },
        value: vol[0], onChange: (v) => { vol[1](v); if (p.onVolumeChange) p.onVolumeChange(v); }
      })),
    h(Group, { label: t('strip.switches', { name }), className: 'gds-strip-btns' },
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.mute', { name }), pressed: mute[0],
        onChange: (v) => { mute[1](v); if (p.onMutedChange) p.onMutedChange(v); }
      }, t('strip.muteShort')),
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.solo', { name }), pressed: solo[0],
        onChange: (v) => { solo[1](v); if (p.onSoloChange) p.onSoloChange(v); }
      }, t('strip.soloShort'))));
}

export { ChannelStrip };
