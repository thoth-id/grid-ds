import { copyText } from '../../../../core/src/clipboard'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import { useT } from '../../shared/i18n'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { CSSProperties, ReactElement } from 'react'

export interface CodeBlockProps {
  className?: string
  code: string
  copy?: boolean
  language?: string
  lineNumbers?: boolean
  /** Height past which the code scrolls vertically; a number is in px */
  maxHeight?: number | string
  title?: string
  /** Wraps long lines instead of scrolling sideways */
  wrap?: boolean
}

const CODE_BLOCK_COPIED_MS = 1500

function renderCodeBlockLine(line: string, index: number): ReactElement {
  return h('span', {
    key: index,
    className: 'gds-cb-line'
  },
    line || ' '
  )
}

function CodeBlock(props: CodeBlockProps): ReactElement {
  const {
    className,
    code: codeProp,
    copy,
    language,
    lineNumbers,
    maxHeight,
    title,
    wrap
  } = props
  const code = codeProp || ''
  const t = useT()
  const [isCopied, setIsCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const lines = code.replace(/\n$/, '').split('\n')
  const hasCopy = copy !== false
  const hasHead = Boolean(title) || hasCopy
  const copiedLabel = t('extras.code.copied', 'Copied')
  const style: CSSProperties & { '--gds-ln': number } = {
    '--gds-ln': String(lines.length).length
  }

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
    }
  }, [])

  function onCopy(): void {
    copyText(code).then((isOk) => {
      if (!isOk) {
        return
      }

      setIsCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setIsCopied(false)
      }, CODE_BLOCK_COPIED_MS)
    })
  }

  return h('figure', { className: cx('gds-cb', lineNumbers && 'has-lines', wrap && 'is-wrap', className) },
    hasHead && h('figcaption', { className: 'gds-cb-head' },
      h('span', { className: 'gds-cb-title' }, title),
      hasCopy && h(Button, {
        icon: isCopied ? 'check' : 'content_copy',
        size: 'sm',
        variant: 'ghost',
        onClick: onCopy
      },
        isCopied ? copiedLabel : t('extras.code.copy', 'Copy')
      ),
      h('span', {
        className: 'gds-sr',
        role: 'status'
      },
        isCopied ? copiedLabel : ''
      )
    ),
    h('div', {
      'aria-label': title || t('extras.code.label', 'Code'),
      className: 'gds-cb-scroll gds-scroll',
      role: 'region',
      style: maxHeight === undefined ? undefined : { maxHeight },
      tabIndex: 0
    },
      h('pre', {
        className: 'gds-cb-pre',
        style
      },
        h('code', { className: language ? 'language-' + language : undefined },
          lines.map(renderCodeBlockLine)
        )
      )
    )
  )
}

export { CodeBlock }
