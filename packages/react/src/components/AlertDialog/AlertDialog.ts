import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Dialog } from '../Dialog/Dialog'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardedRef, ReactElement, ReactNode } from 'react'

export interface AlertDialogProps {
  actionLabel?: string
  cancelLabel?: string
  children?: ReactNode
  defaultOpen?: boolean
  description: ReactNode
  destructive?: boolean
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  title: ReactNode
  trigger?: ReactElement
  width?: number | string
  onAction?: () => void | Promise<unknown>
  onClose?: () => void
  onOpen?: () => void
}

function AlertDialogField(props: AlertDialogProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    actionLabel,
    cancelLabel,
    children,
    defaultOpen,
    description,
    destructive,
    open,
    title,
    trigger,
    width,
    onAction,
    onClose,
    onOpen
  } = props
  const t = useT()
  const autoId = useId()
  const [isOpen, setOpenRaw] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
  const [isBusy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)

  useOpenHandle(ref, setOpen)

  useEffect(() => {
    if (!isOpen) {
      setError(null)
    }
  }, [isOpen])

  useEffect(() => {
    const cancel = error && document.getElementById(autoId + 'c')

    if (cancel) {
      cancel.focus()
    }
  }, [error])

  function setOpen(next: boolean): void {
    if (busyRef.current && !next) {
      return
    }

    setOpenRaw(next)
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
        setOpen(false)
      }, fail)

      return
    }

    setOpen(false)
  }

  function onCancel(): void {
    setOpen(false)
  }

  function onOpenRequest(): void {
    setOpen(true)
  }

  const cancelProps: ButtonProps & { 'data-autofocus': boolean } = {
    'data-autofocus': true,
    disabled: isBusy,
    id: autoId + 'c',
    onClick: onCancel
  }

  return h(Dialog, {
    alert: true,
    open: isOpen,
    showClose: false,
    trigger,
    width,
    onClose: onCancel,
    onOpen: onOpenRequest
  },
    h(Dialog.Header, null,
      h(Dialog.Title, null, title)
    ),
    h(Dialog.Content, null,
      h(Dialog.Description, null, description),
      children,
      error && h(Alert, {
        className: 'gds-ad-error',
        tone: 'danger'
      },
        h(Alert.Content, null, error)
      )
    ),
    h(Dialog.Footer, null,
      h(Button, cancelProps, cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
      h(Button, {
        loading: isBusy,
        tone: destructive ? 'danger' : 'neutral',
        variant: 'primary',
        onClick: runAction
      },
        actionLabel || t('extras.alertDialog.confirm', 'Confirm')
      )
    )
  )
}

const AlertDialog = React.forwardRef<OpenHandle, AlertDialogProps>(AlertDialogField)

export { AlertDialog }
