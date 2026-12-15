import { audioTime } from '../../../core/lib/audio';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { Group } from '../Group/Group';
import { Toggle } from '../Toggle/Toggle';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { KeyboardEvent, ReactElement } from 'react';

export interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
}

const AUDIO_ICONS: Record<'prev' | 'play' | 'pause' | 'stop' | 'rec' | 'next' | 'loop', IconName> = { prev: 'skip_previous', play: 'play_arrow', pause: 'pause', stop: 'stop', rec: 'fiber_manual_record', next: 'skip_next', loop: 'repeat' };

function audioGlyph(name: keyof typeof AUDIO_ICONS): ReactElement { return h(Icon, { name: AUDIO_ICONS[name], size: 16 }); }

function Transport(p: TransportProps): ReactElement {
  const t = useT();
  const [playing, setPlaying] = useControlled(p.playing, !!p.defaultPlaying);
  const [rec, setRec] = useControlled(p.recording, !!p.defaultRecording);
  const [loop, setLoop] = useControlled(p.loop, !!p.defaultLoop);
  const dis = p.disabled, size = p.size || 'md';
  const has = (n: 'back' | 'record' | 'forward' | 'loop') => (p.controls || ['back', 'record', 'forward', 'loop']).indexOf(n) >= 0;
  function togglePlay() {
    const v = !playing;
    setPlaying(v);
    if (p.onPlayingChange) p.onPlayingChange(v);
  }
  function space(e: KeyboardEvent<HTMLDivElement>) {
    const el = e.target;
    if (e.key !== ' ' || dis || !(el instanceof Element) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest('button, a, [role="button"]')) return;
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) togglePlay();
  }
  return h('div', { className: cx('gds-transport', p.className), onKeyDown: space, onKeyUp: space },
    h(Group, { label: p.label || t('transport.label') },
      has('back') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.back'), onClick: p.onBack }, audioGlyph('prev')),
      h(Button, { size: size, disabled: dis, className: 'gds-btn--icon gds-tr-play', 'aria-label': t(playing ? 'transport.pause' : 'transport.play'), onClick: togglePlay }, audioGlyph(playing ? 'pause' : 'play')),
      h(Button, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.stop'),
        onClick: () => {
          setPlaying(false);
          if (rec) { setRec(false); if (p.onRecordingChange) p.onRecordingChange(false); }
          if (playing && p.onPlayingChange) p.onPlayingChange(false);
          if (p.onStop) p.onStop();
        }
      }, audioGlyph('stop')),
      has('record') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon gds-tr-rec', 'aria-label': t('transport.record'), pressed: rec,
        onChange: (v) => { setRec(v); if (p.onRecordingChange) p.onRecordingChange(v); }
      }, audioGlyph('rec')),
      has('forward') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.forward'), onClick: p.onForward }, audioGlyph('next')),
      has('loop') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.loop'), pressed: loop,
        onChange: (v) => { setLoop(v); if (p.onLoopChange) p.onLoopChange(v); }
      }, audioGlyph('loop')),
      p.time != null && h('output', { className: cx('gds-transport-time', 'gds-btn--' + size), 'aria-label': t('transport.position') }, audioTime(p.time, true, p.duration))));
}

export { Transport };
