import { closeToast, subscribeToasts, toast, toasts } from '../../../../web/src/toast'
import type { ToastItem, ToastOptions as CoreToastOptions } from '../../../../web/src/toast'
import { cx } from '../../../../web/src/utils'
import { Button } from '../Button/Button'
import { warnOnce } from '../../shared/dev'
import { ALERT_ICON } from '../../shared/feedback'
import { whenHostMissing } from '../../shared/host'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

type ToastNodeOptions = CoreToastOptions<ReactNode>

export interface ToastOptions extends Omit<ToastNodeOptions, 'tone'> {
  tone?: Tone
}

export interface ToastNamespace {
  /** Closes a toast from code. It does nothing when the toast is already closed. */
  close: (id: number) => void
  /** Shows a toast and returns its id. */
  show: (options: string | ToastOptions) => number
}

function showToast(options: string | ToastOptions): number {
  whenHostMissing(() => {
    warnOnce('Toast:host', 'Toast.show needs a mounted GridProvider, which draws the toasts.')
  })

  return toast(options)
}

function getToasts(): ToastItem[] {
  return toasts.items
}

const Toast: ToastNamespace = {
  close: closeToast,
  show: showToast
}

/** Drawn once by `GridProvider`. */
function Toaster(): ReactElement {
  const t = useT()
  const items = React.useSyncExternalStore(subscribeToasts, getToasts, getToasts)

  function renderToast(item: ToastItem): ReactElement {
    const tone = item.tone as Tone
    const description = item.description as ReactNode
    const title = item.title as ReactNode
    const {
      action
    } = item

    function onActionClick(): void {
      action?.onClick()
      closeToast(item.id)
    }

    function onCloseClick(): void {
      closeToast(item.id)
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
        onClick: onCloseClick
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

export { Toast, Toaster }
