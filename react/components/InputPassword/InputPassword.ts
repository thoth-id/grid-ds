import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { useT } from '../../shared/i18n';
import { inputField, inputText } from '../../shared/input';
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input';
import { h, useState } from '../../shared/react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type InputPasswordProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;

const InputPassword: ForwardRefExoticComponent<InputPasswordProps & RefAttributes<HTMLInputElement>> = inputField<string, HTMLInputElement, InputPasswordProps>(function InputPassword(p, ref) {
  const t = useT();
  const ss = useState(false), shown = ss[0], setShown = ss[1];
  return inputText(p, ref, {
    attrs: { type: shown ? 'text' : 'password' },
    trail: function () {
      return h(IconButton, {
        icon: shown ? 'visibility_off' : 'visibility', 'aria-label': t('input.showPassword'),
        'aria-pressed': shown, disabled: p.disabled, onClick: function () { setShown(!shown); }
      });
    }
  });
}, { empty: '' });
Input.Password = InputPassword;

export { InputPassword };
