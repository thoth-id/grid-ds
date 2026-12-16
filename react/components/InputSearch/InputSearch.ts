import { IconButton } from '../IconButton/IconButton'
import { Input } from '../Input/Input'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { inputAddon, inputField, inputText } from '../../shared/input'
import type { InputAffixProps, InputTextCtx, InputTextNative, InputTextProps } from '../../shared/input'
import { h } from '../../shared/react'
import type { ForwardedRef, ForwardRefExoticComponent, KeyboardEvent, ReactElement, RefAttributes } from 'react'

export interface InputSearchOwnProps extends InputAffixProps {
  maxLength?: number
  minLength?: number
}

export type InputSearchProps = InputTextProps<HTMLInputElement, InputSearchOwnProps, InputTextNative>

function renderInputSearchLead(): ReactElement {
  return inputAddon(h(Icon, { name: 'search' }))
}

function InputSearchField(
  props: InputSearchProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    disabled,
    locked
  } = props
  const t = useT()

  function renderTrail(context: InputTextCtx): ReactElement | null {
    const canClear = context.value && !locked && !disabled

    function onClear(): void {
      context.set('')
      context.focus()
    }

    if (!canClear) {
      return null
    }

    return h(IconButton, {
      'aria-label': t('input.clearSearch'),
      icon: 'close',
      onClick: onClear
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, context: InputTextCtx): void {
    const isEscape = event.key === 'Escape'

    if (isEscape && context.value) {
      event.preventDefault()
      event.stopPropagation()
      context.set('')
    }
  }

  return inputText(props, ref, {
    attrs: {
      enterKeyHint: 'search',
      inputMode: 'search',
      type: 'search'
    },
    cls: 'gds-search',
    keydown: onKeyDown,
    lead: renderInputSearchLead,
    trail: renderTrail
  })
}

const InputSearch: ForwardRefExoticComponent<InputSearchProps & RefAttributes<HTMLInputElement>> =
  inputField<string, HTMLInputElement, InputSearchProps>(InputSearchField, { empty: '' })

Input.Search = InputSearch

export { InputSearch }
