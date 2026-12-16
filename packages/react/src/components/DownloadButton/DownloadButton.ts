import { saveFile } from '../../../../core/src/files'
import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { useT } from '../../shared/i18n'
import { h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface DownloadButtonProps {
  /** Idle label, default "Download" */
  children?: ReactNode
  className?: string
  disabled?: boolean
  errorText?: string
  filename?: string
  /** URL to save. Use with `filename` */
  href?: string
  /** 0 to 100 while working */
  progress?: number
  size?: ButtonProps['size']
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string
  tone?: ButtonProps['tone']
  variant?: ButtonProps['variant']
  /**
   * Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself.
   * Reject to show the error and a retry
   */
  onDownload?: () => Promise<Blob | string | void>
}

type DownloadStatus =
  | 'done'
  | 'error'
  | 'idle'
  | 'working'

const DOWNLOAD_DONE_MS = 2000

const DOWNLOAD_ICON: Record<DownloadStatus, IconName> = {
  done: 'check',
  error: 'refresh',
  idle: 'download',
  working: 'download'
}

function DownloadButton(props: DownloadButtonProps): ReactElement {
  const {
    children,
    className,
    disabled,
    errorText,
    filename,
    href,
    progress,
    size,
    sizeLabel,
    tone,
    variant,
    onDownload
  } = props
  const t = useT()
  const baseId = useId()
  const [status, setStatus] = useState<DownloadStatus>('idle')
  const isAliveRef = useRef(true)
  const timerRef = useRef(0)
  const isWorking = status === 'working'
  const hasProgress = progress !== undefined && progress !== null
  const errorId = `${baseId}-e`

  useEffect(() => {
    isAliveRef.current = true

    return () => {
      isAliveRef.current = false
      clearTimeout(timerRef.current)
    }
  }, [])

  function finish(): void {
    setStatus('done')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      if (isAliveRef.current) {
        setStatus('idle')
      }
    }, DOWNLOAD_DONE_MS)
  }

  function onDownloaded(data: Blob | string | void): void {
    const hasData = data !== undefined && data !== null

    if (hasData) {
      saveFile(data, filename)
    }

    if (isAliveRef.current) {
      finish()
    }
  }

  function onDownloadFailed(): void {
    if (isAliveRef.current) {
      setStatus('error')
    }
  }

  function run(): void {
    if (isWorking) {
      return
    }

    if (onDownload) {
      setStatus('working')
      Promise.resolve()
        .then(onDownload)
        .then(onDownloaded, onDownloadFailed)

      return
    }

    if (href) {
      saveFile(href, filename)
      finish()
    }
  }

  function getLabel(): ReactNode {
    if (status === 'done') {
      return t('download.done')
    }

    if (status === 'error') {
      return t('download.retry')
    }

    if (isWorking && hasProgress) {
      const roundedProgress = Math.round(progress)

      return t('download.progress', { n: roundedProgress })
    }

    return children || t('download.label')
  }

  const label = getLabel()
  const cappedProgress = Math.min(100, progress ?? 0)
  const percent = Math.max(0, cappedProgress)

  return h('span', { className: cx('gds-dl', className) },
    h(Button, {
      'aria-describedby': status === 'error' ? errorId : undefined,
      className: 'gds-dl-btn',
      disabled,
      icon: DOWNLOAD_ICON[status],
      loading: isWorking,
      size,
      tone,
      variant,
      onClick: run
    },
      h('span', null, label),
      status === 'idle' && sizeLabel && h('span', { className: 'gds-dl-size gds-mono' },
        sizeLabel
      ),
      isWorking && hasProgress && h('span', {
        'aria-hidden': true,
        className: 'gds-dl-bar',
        style: { width: `${percent}%` }
      })
    ),
    status === 'error' && h('span', {
      className: 'gds-error',
      id: errorId,
      role: 'alert'
    },
      errorText || t('download.failed')
    ),
    h('span', {
      'aria-live': 'polite',
      className: 'gds-sr'
    },
      status === 'done' ? t('download.done') : ''
    )
  )
}

export { DownloadButton }
