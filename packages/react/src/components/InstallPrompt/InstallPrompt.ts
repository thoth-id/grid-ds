import { gridFmt } from '../../../../core/src/i18n'
import { pwa, pwaRecall, pwaRemember, pwaSubscribe } from '../../../../core/src/pwa'
import type { PwaInstallOutcome, PwaPlatform } from '../../../../core/src/pwa'
import { Button } from '../Button/Button'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { PwaCard } from '../../shared/pwa'
import { h, useEffect, useState } from '../../shared/react'
import type { ReactElement } from 'react'

export interface InstallPromptProps {
  className?: string
  demo?: boolean
  dismissDays?: number
  name?: string
  platform?: PwaPlatform
  storageKey?: string
  variant?: 'card' | 'sheet'
  onDismiss?: () => void
  onInstall?: (outcome: PwaInstallOutcome) => void
}

function usePwaSubscription(): void {
  const [, setCount] = useState(0)

  useEffect(() => {
    return pwaSubscribe(() => {
      setCount((count) => count + 1)
    })
  }, [])
}

function InstallPrompt(props: InstallPromptProps): ReactElement | null {
  const {
    className,
    demo,
    dismissDays,
    name,
    platform,
    storageKey,
    variant,
    onDismiss,
    onInstall
  } = props
  const t = useT()
  const [isMounted, setIsMounted] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const key = storageKey || 'grid-pwa-install-dismissed'
  const days = dismissDays ?? 30

  usePwaSubscription()

  function onClose(): void {
    if (!demo) {
      pwaRemember(key)
    }

    setIsHidden(true)
    onDismiss?.()
  }

  function onInstallClick(): void {
    pwa.promptInstall().then((outcome) => {
      if (outcome === 'accepted') {
        setIsHidden(true)
      }

      onInstall?.(outcome)
    })
  }

  useEffect(() => {
    pwa.init()
    setIsMounted(true)
  }, [])

  if (!isMounted || isHidden) {
    return null
  }

  const currentPlatform = platform || pwa.platform()
  const isStandalone = pwa.isStandalone()
  const wasDismissed = pwaRecall(key, days)
  const isInstalled = !demo && (isStandalone || wasDismissed)

  if (isInstalled) {
    return null
  }

  const isIos = currentPlatform === 'ios'

  const canPrompt = pwa.canPromptInstall()

  if (!isIos && !demo && !canPrompt) {
    return null
  }

  let title = t('pwa.install.title', 'Install the app')

  if (name) {
    title = gridFmt(t('pwa.install.titleNamed', 'Install {name}'), { name })
  }

  const isSheet = variant === 'sheet'
  const dismissLabel = t('pwa.install.dismiss', 'Dismiss')

  if (isIos) {
    return h(PwaCard, {
      className,
      dismissLabel,
      icon: 'add_to_home_screen',
      sheet: isSheet,
      title: name ? title : t('pwa.install.ios.title', 'Install on your iPhone'),
      onDismiss: onClose
    },
      h('ol', { className: 'gds-pwa-steps' },
        h('li', null,
          t('pwa.install.ios.step1', 'Tap the Share button in the browser bar.'),
          ' ',
          h(Icon, {
            className: 'gds-pwa-inline',
            name: 'ios_share'
          })
        ),
        h('li', null,
          t('pwa.install.ios.step2', 'Choose Add to Home Screen.'),
          ' ',
          h(Icon, {
            className: 'gds-pwa-inline',
            name: 'add_box'
          })
        ),
        h('li', null, t('pwa.install.ios.step3', 'Tap Add.'))
      )
    )
  }

  const action = h(Button, {
    size: 'sm',
    variant: 'primary',
    onClick: onInstallClick
  },
    t('pwa.install.button', 'Install')
  )

  return h(PwaCard, {
    action,
    className,
    dismissLabel,
    icon: 'add_to_home_screen',
    sheet: isSheet,
    title,
    onDismiss: onClose
  },
    t('pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.')
  )
}

export { InstallPrompt }
