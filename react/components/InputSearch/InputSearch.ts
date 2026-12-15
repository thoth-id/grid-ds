import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputAddon, inputField, inputText } from '../../shared/input';
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input';
import { h } from '../../shared/react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type InputSearchProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;

const InputSearch: ForwardRefExoticComponent<InputSearchProps & RefAttributes<HTMLInputElement>> = inputField<string, HTMLInputElement, InputSearchProps>(function InputSearch(p, ref) {
  const t = useT();
  return inputText(p, ref, {
    attrs: { type: 'search', inputMode: 'search', enterKeyHint: 'search' },
    cls: 'gds-search',
    lead: function () { return inputAddon(h(Icon, { name: 'search' })); },
    trail: function (c) {
      return c.value && !p.locked && !p.disabled
        ? h(IconButton, { icon: 'close', 'aria-label': t('input.clearSearch'), onClick: function () { c.set(''); c.focus(); } })
        : null;
    },
    keydown: function (e, c) {
      if (e.key === 'Escape' && c.value) { e.preventDefault(); e.stopPropagation(); c.set(''); }
    }
  });
}, { empty: '' });
Input.Search = InputSearch;

export { InputSearch };
