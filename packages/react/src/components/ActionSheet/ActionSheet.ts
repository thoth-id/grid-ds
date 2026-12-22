import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { BottomSheet, BottomSheetTrigger } from '../BottomSheet/BottomSheet'
import type { BottomSheetTriggerProps } from '../BottomSheet/BottomSheet'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { splitParts, warnLooseParts } from '../../shared/parts'
import { React, h } from '../../shared/react'
import type { ActionTone, OpenHandle } from '../../shared/types'
import type {
  ButtonHTMLAttributes,
  ForwardRefExoticComponent,
  ForwardedRef,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface ActionSheetAction {
  disabled?: boolean
  icon?: IconName
  label: string
  tone?: ActionTone
  onSelect?: () => void
}

export interface ActionSheetProps {
  actions: ActionSheetAction[]
  cancelLabel?: string
  /** `ActionSheet.Trigger`. */
  children?: ReactNode
  className?: string
  contained?: boolean
  defaultOpen?: boolean
  description?: ReactNode
  label?: string
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  title?: string
  onClose?: () => void
  onOpen?: () => void
  onSelect?: (action: ActionSheetAction) => void
}

export type ActionSheetTriggerProps = BottomSheetTriggerProps

export interface ActionSheetComponent extends ForwardRefExoticComponent<ActionSheetProps & RefAttributes<OpenHandle>> {
  Trigger: (props: ActionSheetTriggerProps) => ReactElement
}

type ActionSheetButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  'data-autofocus'?: boolean
}

function ActionSheetField(props: ActionSheetProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    actions: actionsProp,
    cancelLabel,
    children,
    className,
    contained,
    defaultOpen,
    description,
    label,
    open,
    title,
    onClose,
    onOpen,
    onSelect
  } = props
  const actions = actionsProp || []
  const { parts: triggers } = splitParts(children, BottomSheetTrigger)

  warnLooseParts('ActionSheet', children, [BottomSheetTrigger], [BottomSheetTrigger])
  const t = useT()
  const firstEnabledIndex = actions.findIndex((action) => !action.disabled)

  function renderContent(close: () => void): ReactNode[] {
    function renderAction(
      action: ActionSheetAction,
      index: number
    ): ReactElement {
      function onClick(): void {
        close()

        if (action.onSelect) {
          action.onSelect()

          return
        }

        onSelect?.(action)
      }

      const buttonProps: ActionSheetButtonProps = {
        className: cx('gds-mob-action', action.tone === 'danger' && 'is-danger'),
        'data-autofocus': index === firstEnabledIndex ? true : undefined,
        disabled: action.disabled,
        type: 'button',
        onClick
      }

      return h('li', { key: index },
        h('button', buttonProps,
          action.icon && h(Icon, {
            name: action.icon,
            size: 20
          }),
          action.label
        )
      )
    }

    return [
      description && h('p', {
        key: 'd',
        className: 'gds-mob-actions-desc'
      },
        description
      ),
      h('ul', {
        key: 'a',
        className: 'gds-mob-actions-list'
      },
        actions.map(renderAction)
      ),
      h('button', {
        key: 'c',
        className: 'gds-mob-action gds-mob-cancel',
        type: 'button',
        onClick: close
      },
        cancelLabel || t('mobile.action.cancel', 'Cancel')
      )
    ]
  }

  return h(BottomSheet, {
    className: cx('gds-mob-actions', className),
    contained,
    defaultOpen,
    label,
    open,
    ref,
    showClose: false,
    snapPoints: ['auto'],
    onClose,
    onOpen
  },
    ...triggers,
    title && h(BottomSheet.Header, null,
      h(BottomSheet.Title, null, title)
    ),
    h(BottomSheet.Content, { children: renderContent })
  )
}

const ActionSheetBase = React.forwardRef<OpenHandle, ActionSheetProps>(ActionSheetField)

const ActionSheet: ActionSheetComponent = Object.assign(ActionSheetBase, {
  Trigger: BottomSheetTrigger
})

export { ActionSheet, BottomSheetTrigger as ActionSheetTrigger }
