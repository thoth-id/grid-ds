import { dismissToast, toast as showToast, toasts } from '../../../../core/src/toast'
import type { ToastItem, ToastOptions as CoreToastOptions } from '../../../../core/src/toast'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import { ALERT_ICON } from '../../shared/feedback'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useEffect, useState } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

type ToastNodeOptions = CoreToastOptions<ReactNode>

export interface ToastOptions extends Omit<ToastNodeOptions, 'tone'> {
  tone?: Tone
}

export interface ToastFunction {
  (options: string | ToastOptions): number
  dismiss(id: number): void
}

function showToastOptions(options: string | ToastOptions): number {
  return showToast(options)
}

/** Shows a toast and returns its id. `toast.dismiss(id)` closes it; it does nothing when it is already closed. */
const toast: ToastFunction = Object.assign(showToastOptions, { dismiss: dismissToast })

function Toaster(): ReactElement {
  const t = useT()
  const [items, setItems] = useState<ToastItem[]>(toasts.items)

  useEffect(() => {
    toasts.subs.push(setItems)

    return () => {
      toasts.subs = toasts.subs.filter((sub) => sub !== setItems)
    }
  }, [])

  function renderToast(item: ToastItem): ReactElement {
    const tone = item.tone as Tone
    const description = item.description as ReactNode
    const title = item.title as ReactNode
    const {
      action
    } = item

    function onActionClick(): void {
      action?.onClick()
      dismissToast(item.id)
    }

    function onDismissClick(): void {
      dismissToast(item.id)
    }

    return h('div', {
      key: item.id,
      className: cx('gds-toast', 'gds-toast--' + tone),
      role: tone === 'danger' ? 'alert' : 'status'
    },
      tone !== 'neutral' && h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'gds-toast-body' },
        h('strong', { className: 'gds-toast-title' }, title),
        description && h('div', { className: 'gds-toast-desc' }, description)
      ),
      action && h(Button, {
        size: 'sm',
        onClick: onActionClick
      },
        action.label
      ),
      h('button', {
        'aria-label': t('toast.dismiss'),
        className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon',
        type: 'button',
        onClick: onDismissClick
      },
        h(Icon, { name: 'close' })
      )
    )
  }

  return h('div', {
    'aria-label': t('toast.region'),
    className: 'gds-toaster',
    role: 'region'
  },
    items.map(renderToast)
  )
}

export { Toaster, toast }
