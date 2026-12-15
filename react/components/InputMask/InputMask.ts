import { BR_TOKENS, brClean, brFormat, brResolve, brSlots, brToken } from '../../../core/lib/brazil';
import { maskCaret, maskDef } from '../../../core/lib/masks';
import { Input } from '../Input/Input';
import { MasksCtx } from '../../shared/brazil';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { inputAttrs, inputBox, inputCall, inputField, inputHidden, inputId, inputRef, inputReport, inputWrap } from '../../shared/input';
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input';
import { React, h, useRef, useState } from '../../shared/react';
import type { ChangeEvent, FocusEvent, ForwardRefExoticComponent, InputHTMLAttributes, RefAttributes } from 'react';

/** Augment this in your app to list your masks in the IDE: `interface Register { masks: typeof masks }` */
export interface Register {}
export type RegisteredMasks = Register extends { masks: infer M } ? M : Record<never, never>;
export type InputMaskName = keyof RegisteredMasks | 'cpf' | 'cnpj' | 'phone' | 'cep';
export type InputMaskProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  /** A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A` letter, `*` letter or digit, any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: InputMaskName | (string & Record<never, never>) | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}, InputTextNative>;

const InputMask: ForwardRefExoticComponent<InputMaskProps & RefAttributes<HTMLInputElement>> = inputField<string, HTMLInputElement, InputMaskProps>(function InputMask(p, ref) {
  const id = inputId(p), t = useT();
  const def = maskDef(p.mask, React.useContext(MasksCtx));
  const mask = def.mask, tokens = def.tokens, upper = p.uppercase != null ? !!p.uppercase : !!def.uppercase;
  const sanitize = p.sanitize || def.sanitize;
  const vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), setValue = vs[1];
  const ts = useState(0), tick = ts[0], setTick = ts[1];
  const bs = useState(false), blurred = bs[0], setBlurred = bs[1];
  const caret = useRef<number | null>(null), own = useRef<HTMLInputElement | null>(null), setRef = inputRef(ref, own);
  const raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper, tokens);
  const slots = brSlots(brResolve(mask, ''), tokens);
  const digitsOnly = slots.every(function (s) { return brToken(tokens, s) === BR_TOKENS['0']; });
  const full = raw.length >= brSlots(brResolve(mask, raw), tokens).length;
  const found = raw && !p.locked && def.validate ? def.validate(raw, t) : true;
  inputReport(p, typeof found === 'string' ? found : '');
  const error = p.error || (typeof found === 'string' && (blurred || full) ? found : undefined);

  useIsoLayoutEffect(function () {
    const el = own.current;
    if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    if (p.locked) return;
    const el = e.target, text = el.value;
    const type = 'inputType' in e.nativeEvent && typeof e.nativeEvent.inputType === 'string' ? e.nativeEvent.inputType : '';
    const paste = type === 'insertFromPaste' || type === 'insertFromDrop';
    const clean = sanitize ? sanitize(text, paste) : text;
    let next = brClean(mask, clean, upper, tokens), n: number;
    if (clean !== text) n = next.length;
    else {
      n = brClean(mask, text.slice(0, el.selectionStart || 0), upper, tokens).length;
      // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
      if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
      else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
    }
    caret.current = maskCaret(mask, next, n, tokens);
    setTick(tick + 1);
    inputCall(p, 'onChange', e);
    if (next === raw) return;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next);
  }

  const q: InputMaskProps = {
    ...p,
    error: error,
    onBlur: function (e: FocusEvent<HTMLInputElement>) { setBlurred(true); if (p.onBlur) p.onBlur(e); }
  };
  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(q, id, {
      type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined,
      placeholder: def.placeholder
    }),
    ref: setRef, className: 'gds-input', name: undefined, value: brFormat(mask, raw, upper, tokens), onChange: onChange
  };
  const el = h('input', attrs);
  return inputWrap(q, id, h(React.Fragment, null, inputBox(q, el), inputHidden(p.name, raw, p.disabled)), 'gds-masked');
}, { empty: '' });
Input.Mask = InputMask;

export { InputMask };
