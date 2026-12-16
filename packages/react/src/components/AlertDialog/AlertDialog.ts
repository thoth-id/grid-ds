import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Dialog } from '../Dialog/Dialog'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface AlertDialogProps {
  actionLabel?: string
  cancelLabel?: string
  children?: ReactNode
  defaultOpen?: boolean
  description: ReactNode
  destructive?: boolean
  open?: boolean
  title: ReactNode
  trigger?: ReactElement
  width?: number | string
  onAction?: () => void | Promise<unknown>
  onOpenChange?: (open: boolean) => void
}

function AlertDialog(props: AlertDialogProps): ReactElement {
  const {
    actionLabel,
    cancelLabel,
    children,
    defaultOpen: defaultOpenProp,
    description,
    destructive,
    open: openProp,
    title,
    trigger,
    width,
    onAction,
    onOpenChange
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const t = useT()
  const autoId = useId()
  const [isOpen, setOpen] = useControlled(openProp, defaultOpen)
  const [isBusy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)

  useEffect(() => {
    const cancel = error && document.getElementById(autoId + 'c')

    if (cancel) {
      cancel.focus()
    }
  }, [error])

  function onChange(next: boolean): void {
    if (busyRef.current && !next) {
      return
    }

    setOpen(next)

    if (!next) {
      setError(null)
    }

    onOpenChange?.(next)
  }

  function fail(reason: unknown): void {
    const message = reason instanceof Error ? reason.message : ''

    busyRef.current = false
    setBusy(false)
    setError(message || t('extras.alertDialog.error', 'Something went wrong. Try again.'))
  }

  function runAction(): void {
    let result: void | Promise<unknown>

    setError(null)

    try {
      result = onAction?.()
    } catch (reason) {
      fail(reason)

      return
    }

    const isPromise = typeof result?.then === 'function'

    if (result && isPromise) {
      busyRef.current = true
      setBusy(true)
      result.then(() => {
        busyRef.current = false
        setBusy(false)
        onChange(false)
      }, fail)

      return
    }

    onChange(false)
  }

  function onCancel(): void {
    onChange(false)
  }

  const cancelProps: ButtonProps & { 'data-autofocus': boolean } = {
    'data-autofocus': true,
    disabled: isBusy,
    id: autoId + 'c',
    onClick: onCancel
  }

  return h(Dialog, {
    alert: true,
    description,
    footer: h(React.Fragment, null,
      h(Button, cancelProps, cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
      h(Button, {
        loading: isBusy,
        variant: destructive ? 'danger' : 'primary',
        onClick: runAction
      },
        actionLabel || t('extras.alertDialog.confirm', 'Confirm')
      )
    ),
    open: isOpen,
    title,
    trigger,
    width,
    onOpenChange: onChange
  },
    children,
    error && h(Alert, {
      className: 'gds-ad-error',
      tone: 'danger'
    },
      error
    )
  )
}

export { AlertDialog }
