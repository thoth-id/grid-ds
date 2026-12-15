import { Input } from '../Input/Input';
import { inputField, inputText } from '../../shared/input';
import type { InputTextProps } from '../../shared/input';
import type { ForwardRefExoticComponent, RefAttributes, TextareaHTMLAttributes } from 'react';

export type InputTextAreaProps = InputTextProps<HTMLTextAreaElement, { maxLength?: number; minLength?: number }, TextareaHTMLAttributes<HTMLTextAreaElement>>;

const InputTextArea: ForwardRefExoticComponent<InputTextAreaProps & RefAttributes<HTMLTextAreaElement>> = inputField<string, HTMLTextAreaElement, InputTextAreaProps>(function InputTextArea(p, ref) {
  return inputText(p, ref, { tag: 'textarea', attrs: { rows: 4 }, cls: 'gds-textarea' });
}, { empty: '' });
Input.TextArea = InputTextArea;

export { InputTextArea };
