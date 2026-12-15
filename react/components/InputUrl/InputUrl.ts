import { Input } from '../Input/Input';
import { useT } from '../../shared/i18n';
import { inputField, inputText } from '../../shared/input';
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type InputUrlProps = InputTextProps<HTMLInputElement, InputAffixProps, InputTextNative>;

const InputUrl: ForwardRefExoticComponent<InputUrlProps & RefAttributes<HTMLInputElement>> = inputField<string, HTMLInputElement, InputUrlProps>(function InputUrl(p, ref) {
  const t = useT();
  return inputText(p, ref, {
    attrs: { type: 'url', inputMode: 'url' },
    check: function (v) { return /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i.test(v.trim()); },
    message: t('input.invalidUrl')
  });
}, { empty: '' });
Input.Url = InputUrl;

export { InputUrl };
