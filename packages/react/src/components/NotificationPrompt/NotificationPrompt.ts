import type { IconName } from '../../../../core/src/icons'
import { pwa, pwaRecall, pwaRemember } from '../../../../core/src/pwa'
import type { PwaPermission, PwaPlatform, PwaPushSubscription } from '../../../../core/src/pwa'
import { Button } from '../Button/Button'
import { useT } from '../../shared/i18n'
import { PwaCard } from '../../shared/pwa'
import { h, useEffect, useState } from '../../shared/react'
import type { ReactElement } from 'react'

export type NotificationPromptState =
  | 'default'
  | 'denied'
  | 'granted'
  | 'needs-install'
  | 'unsupported'

export interface NotificationPromptProps {
  className?: string
  description?: string
  dismissDays?: number
  platform?: PwaPlatform
  serviceWorkerUrl?: string
  state?: NotificationPromptState
  storageKey?: string
  title?: string
  vapidPublicKey?: string
  onError?: (error: unknown) => void
  onPermission?: (permission: PwaPermission) => void
  onSubscribe?: (subscription: PwaPushSubscription) => void
}

interface NotificationPromptContent {
  action?: ReactElement
  body: string
  onDismiss?: () => void
  title: string
}

const NOTIFICATION_PROMPT_ICONS: Record<NotificationPromptState, IconName> = {
  'default': 'notifications',
  denied: 'notifications_off',
  granted: 'notifications_active',
  'needs-install': 'add_to_home_screen',
  unsupported: 'block'
}

function NotificationPrompt(props: NotificationPromptProps): ReactElement | null {
  const {
    className,
    description,
    dismissDays,
    platform,
    serviceWorkerUrl,
    state: stateProp,
    storageKey,
    title,
    vapidPublicKey,
    onError,
    onPermission,
    onSubscribe
  } = props
  const t = useT()
  const [isMounted, setMounted] = useState(false)
  const [permission, setPermission] = useState<PwaPermission | null>(null)
  const [isBusy, setBusy] = useState(false)
  const [hasFailed, setFailed] = useState(false)
  const [isHidden, setHidden] = useState(false)
  const key = storageKey || 'grid-pwa-notify-dismissed'
  const days = dismissDays ?? 14

  useEffect(() => {
    setPermission(pwa.notificationPermission())
    setMounted(true)
  }, [])

  if (!isMounted || isHidden) {
    return null
  }

  const currentPlatform = platform || pwa.platform()

  function getState(): NotificationPromptState | null {
    if (stateProp) {
      return stateProp
    }

    if (currentPlatform === 'ios' && !pwa.isStandalone()) {
      return 'needs-install'
    }

    if (permission === 'unsupported') {
      return 'unsupported'
    }

    return permission
  }

  const state = getState()
  const isDefault = state === 'default'

  if (isDefault && !stateProp && pwaRecall(key, days)) {
    return null
  }

  function onEnable(): void {
    setBusy(true)
    setFailed(false)
    pwa.requestNotifications().then((result) => {
      setPermission(result)
      onPermission?.(result)

      if (result === 'granted' && vapidPublicKey) {
        return pwa.subscribePush({
          serviceWorkerUrl,
          vapidPublicKey
        }).then((subscription) => {
          onSubscribe?.(subscription)
        })
      }
    }).catch((error) => {
      setFailed(true)
      onError?.(error)
    }).then(() => {
      setBusy(false)
    })
  }

  function onLater(): void {
    if (!stateProp) {
      pwaRemember(key)
    }

    setHidden(true)
  }

  function getDeniedHint(): string {
    if (currentPlatform === 'ios') {
      return t(
        'pwa.notify.denied.ios',
        'Open Settings, find this app, tap Notifications and allow them.'
      )
    }

    if (currentPlatform === 'android') {
      return t(
        'pwa.notify.denied.android',
        'Open Android Settings, Apps, this app, Notifications, and allow them. '
          + 'In the browser, use the lock icon next to the address.'
      )
    }

    return t(
      'pwa.notify.denied.desktop',
      'Click the lock icon next to the address and set Notifications to Allow.'
    )
  }

  function getContent(): NotificationPromptContent {
    if (state === 'granted') {
      return {
        body: t('pwa.notify.granted.body', 'You will get notices on this device.'),
        title: t('pwa.notify.granted.title', 'Notifications are on')
      }
    }

    if (state === 'denied') {
      const hint = getDeniedHint()
      const body = t(
        'pwa.notify.denied.body',
        'To turn them back on, change the permission in your settings.'
      )

      return {
        body: `${body} ${hint}`,
        title: t('pwa.notify.denied.title', 'Notifications are blocked')
      }
    }

    if (state === 'unsupported') {
      return {
        body: t(
          'pwa.notify.unsupported.body',
          'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.'
        ),
        title: t('pwa.notify.unsupported.title', 'Notifications are not available')
      }
    }

    if (state === 'needs-install') {
      return {
        body: t(
          'pwa.notify.install.body',
          'On iPhone and iPad, notifications only work after you add the app to your home screen. '
            + 'Tap Share, then Add to Home Screen, and open it from there.'
        ),
        title: t('pwa.notify.install.title', 'Install the app first')
      }
    }

    return {
      action: h(Button, {
        loading: isBusy,
        size: 'sm',
        variant: 'primary',
        onClick: onEnable
      },
        t('pwa.notify.enable', 'Turn on')
      ),
      body: description || t(
        'pwa.notify.body',
        'Get a notice when something needs your attention. You can turn it off at any time.'
      ),
      onDismiss: onLater,
      title: title || t('pwa.notify.title', 'Stay up to date')
    }
  }

  const content = getContent()
  const icon = (state && NOTIFICATION_PROMPT_ICONS[state]) || NOTIFICATION_PROMPT_ICONS.default

  return h(PwaCard, {
    action: content.action,
    className,
    dismissLabel: t('pwa.notify.later', 'Not now'),
    icon,
    title: content.title,
    onDismiss: content.onDismiss
  },
    content.body,
    hasFailed && h('div', {
      className: 'gds-pwa-error',
      role: 'alert'
    },
      t('pwa.notify.error', 'Could not turn on notifications. Try again.')
    )
  )
}

export { NotificationPrompt }
