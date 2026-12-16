import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { BottomSheet } from '../BottomSheet/BottomSheet'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react'

export interface ActionSheetAction {
  disabled?: boolean
  icon?: IconName
  label: string
  tone?: 'default' | 'danger'
  onSelect?: () => void
}

export interface ActionSheetProps {
  actions: ActionSheetAction[]
  cancelLabel?: string
  className?: string
  contained?: boolean
  defaultOpen?: boolean
  description?: ReactNode
  label?: string
  open?: boolean
  title?: string
  trigger?: ReactElement
  onOpenChange?: (open: boolean) => void
  onSelect?: (action: ActionSheetAction) => void
}

type ActionSheetButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  'data-autofocus'?: boolean
}

function ActionSheet(props: ActionSheetProps): ReactElement {
  const {
    actions: actionsProp,
    cancelLabel,
    className,
    contained,
    defaultOpen,
    description,
    label,
    open,
    title,
    trigger,
    onOpenChange,
    onSelect
  } = props
  const actions = actionsProp || []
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
    children: renderContent,
    className: cx('gds-mob-actions', className),
    contained,
    defaultOpen,
    hideClose: true,
    label,
    open,
    snapPoints: ['auto'],
    title,
    trigger,
    onOpenChange
  })
}

export { ActionSheet }
