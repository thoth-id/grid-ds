import { createQueue } from '../../../../web/src/queue'
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Dialog, DialogLayer, DialogTrigger } from '../Dialog/Dialog'
import type { DialogTriggerProps } from '../Dialog/Dialog'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { whenHostMissing } from '../../shared/host'
import { useT } from '../../shared/i18n'
import { splitParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardRefExoticComponent, ForwardedRef, ReactElement, ReactNode, RefAttributes } from 'react'

export interface ConfirmProps {
  actionLabel?: string
  cancelLabel?: string
  /** `Confirm.Trigger`; anything else is shown under the description. */
  children?: ReactNode
  defaultOpen?: boolean
  description: ReactNode
  destructive?: boolean
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  title: ReactNode
  width?: number | string
  onAction?: () => void | Promise<unknown>
  onClose?: () => void
  onOpen?: () => void
}

export type ConfirmTriggerProps = DialogTriggerProps

/** What `Confirm.ask` takes: the props of `Confirm` that do not open or close it. */
export type ConfirmAskOptions = Pick<
  ConfirmProps,
  'actionLabel' | 'cancelLabel' | 'description' | 'destructive' | 'onAction' | 'title' | 'width'
>

export interface ConfirmAlertOptions {
  /** Text of the only button. Defaults to OK. */
  actionLabel?: string
  description?: ReactNode
  title: ReactNode
  width?: number | string
}

export interface ConfirmComponent extends ForwardRefExoticComponent<ConfirmProps & RefAttributes<OpenHandle>> {
  /** Shows a message with one button. It resolves when the person closes it. */
  alert: (options: ConfirmAlertOptions) => Promise<void>
  /**
   * Asks from code, with nothing to render: `true` for the action, `false` for Cancel and Esc. With an async
   * `onAction` it resolves when that ends. It rejects when no `GridProvider` is mounted.
   */
  ask: (options: ConfirmAskOptions) => Promise<boolean>
  Trigger: (props: ConfirmTriggerProps) => ReactElement
}

interface ConfirmLayerProps extends Omit<ConfirmProps, 'description'> {
  description?: ReactNode
  /** Only the action button, for `Confirm.alert`. */
  isAlert?: boolean
}

function ConfirmLayerField(props: ConfirmLayerProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    actionLabel,
    cancelLabel,
    children,
    defaultOpen,
    description,
    destructive,
    isAlert,
    open,
    title,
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
    setError(message || t('extras.confirm.error', 'Something went wrong. Try again.'))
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

  const { parts: triggers, rest: content } = splitParts(children, DialogTrigger)
  const cancelProps: ButtonProps & { 'data-autofocus': boolean } = {
    'data-autofocus': true,
    disabled: isBusy,
    id: autoId + 'c',
    onClick: onCancel
  }
  const actionProps: ButtonProps & { 'data-autofocus'?: boolean } = {
    'data-autofocus': isAlert,
    loading: isBusy,
    tone: destructive ? 'danger' : 'neutral',
    variant: 'primary',
    onClick: runAction
  }
  const actionText = isAlert ? t('extras.confirm.ok', 'OK') : t('extras.confirm.confirm', 'Confirm')

  return h(DialogLayer, {
    open: isOpen,
    role: 'alertdialog',
    width,
    onClose: onCancel,
    onOpen: onOpenRequest
  },
    ...triggers,
    h(Dialog.Header, null,
      h(Dialog.Title, null, title)
    ),
    h(Dialog.Content, null,
      description && h(Dialog.Description, null, description),
      content,
      error && h(Alert, {
        className: 'gds-confirm-error',
        tone: 'danger'
      },
        h(Alert.Content, null, error)
      )
    ),
    h(Dialog.Footer, null,
      !isAlert && h(Button, cancelProps, cancelLabel || t('extras.confirm.cancel', 'Cancel')),
      h(Button, actionProps, actionLabel || actionText)
    )
  )
}

const ConfirmLayer = React.forwardRef<OpenHandle, ConfirmLayerProps>(ConfirmLayerField)

function ConfirmField(props: ConfirmProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  return h(ConfirmLayer, {
    ...props,
    ref
  })
}

interface ConfirmRequest {
  id: number
  options: ConfirmLayerProps
  resolve: (isConfirmed: boolean) => void
}

const requests = createQueue<ConfirmRequest>()

let lastRequestId = 0

function requestConfirm(name: string, options: ConfirmLayerProps): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const request: ConfirmRequest = {
      id: ++lastRequestId,
      options,
      resolve
    }

    requests.add(request)
    whenHostMissing(() => {
      requests.remove(request)
      reject(new Error(`Grid: ${name} needs a mounted GridProvider, which draws the dialog.`))
    })
  })
}

function askConfirm(options: ConfirmAskOptions): Promise<boolean> {
  return requestConfirm('Confirm.ask', options)
}

async function alertConfirm(options: ConfirmAlertOptions): Promise<void> {
  await requestConfirm('Confirm.alert', {
    ...options,
    isAlert: true
  })
}

/** Draws the calls to `Confirm.ask` and `Confirm.alert`, one at a time. Drawn once by `GridProvider`. */
function ConfirmHost(): ReactElement | null {
  const [request] = React.useSyncExternalStore(requests.subscribe, requests.getItems, requests.getItems)

  if (!request) {
    return null
  }

  const {
    id,
    options,
    resolve
  } = request

  function answer(isConfirmed: boolean): void {
    requests.remove(request)
    resolve(isConfirmed)
  }

  function onAction(): void | Promise<unknown> {
    const result = options.onAction?.()

    if (result) {
      return result.then(() => {
        answer(true)
      })
    }

    answer(true)
  }

  function onClose(): void {
    answer(false)
  }

  return h(ConfirmLayer, {
    ...options,
    key: id,
    open: true,
    onAction,
    onClose
  })
}

const ConfirmBase = React.forwardRef<OpenHandle, ConfirmProps>(ConfirmField)

const Confirm: ConfirmComponent = Object.assign(ConfirmBase, {
  Trigger: DialogTrigger,
  alert: alertConfirm,
  ask: askConfirm
})

export { Confirm, ConfirmHost, DialogTrigger as ConfirmTrigger }
