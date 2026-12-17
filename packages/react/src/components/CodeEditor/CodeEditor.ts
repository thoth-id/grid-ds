import { copyText } from '../../../../core/src/clipboard'
import {
  codeDiff,
  codeIndent,
  codeLineCount,
  codeNewline,
  codeOutdent
} from '../../../../core/src/code'
import type { CodeEdit } from '../../../../core/src/code'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import {
  inputAttrs,
  inputCall,
  inputField,
  inputId,
  inputRef,
  inputReport,
  inputWrap
} from '../../shared/input'
import type { InputComponent, InputTextProps } from '../../shared/input'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent as ReactChangeEvent,
  CSSProperties,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode,
  TextareaHTMLAttributes
} from 'react'

export interface CodeEditorOwnProps {
  /** Shows the Copy button in the head. Default true. */
  copy?: boolean
  /** 1-based line to mark as wrong, in the gutter and behind the text. It is also read out with the error. */
  errorLine?: number
  /**
   * Colours the text: returns the nodes drawn in a layer behind the (then transparent) text of the field.
   * The layer must keep the text exactly as it is: same characters, only wrapped in spans.
   */
  highlight?: (code: string) => ReactNode
  /** Adds the class `language-<language>` to the field and to the highlight layer, for the highlighter of your app */
  language?: string
  /** Line numbers in a gutter that grows with the digits. Default true. */
  lineNumbers?: boolean
  maxLength?: number
  /** The field grows with its content up to this many lines, then scrolls */
  maxRows?: number
  minLength?: number
  /** Lines shown while the content is short. Default 4. */
  minRows?: number
  /** Spaces a Tab inserts and the width of a tab character. Default 2. */
  tabSize?: number
  /** File name in the head, in mono */
  title?: string
}

export type CodeEditorProps = InputTextProps<
  HTMLTextAreaElement,
  CodeEditorOwnProps,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>

interface CodeEditorVars extends CSSProperties {
  '--gds-ce-bar': string
  '--gds-ce-err': number
  '--gds-ce-rows': number
  '--gds-ce-tab': number
}

const CODE_EDITOR_COPIED_MS = 1500

const CODE_EDITOR_MODIFIERS = ['Alt', 'Control', 'Meta', 'Shift']

function renderCodeEditorNumber(count: number, errorLine: number | undefined): ReactElement[] {
  const numbers: ReactElement[] = []

  for (let line = 1; line <= count; line++) {
    numbers.push(h('span', {
      key: line,
      className: cx('gds-ce-num', line === errorLine && 'is-error')
    },
      line
    ))
  }

  return numbers
}

function CodeEditorField(
  props: CodeEditorProps,
  ref: ForwardedRef<HTMLTextAreaElement>
): ReactElement {
  const {
    copy,
    errorLine,
    highlight,
    language,
    lineNumbers = true,
    maxRows,
    minRows = 4,
    tabSize = 2,
    title
  } = props
  const t = useT()
  const id = inputId(props)
  const [value, setValue] = useControlled(props.value, props.defaultValue ?? '')
  const [bar, setBar] = useState(0)
  const [isCopied, setIsCopied] = useState(false)
  const ownRef = useRef<HTMLTextAreaElement | null>(null)
  const setRef = inputRef(ref, ownRef)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const selectionRef = useRef<CodeEdit | null>(null)
  const isEscapedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const count = codeLineCount(value)
  const rows = Math.max(minRows, Math.min(count, maxRows ?? count))
  const hasCopy = copy !== false
  const hasHead = Boolean(title) || hasCopy
  const hasMark = errorLine !== undefined && errorLine >= 1 && errorLine <= count
  const hasLayer = Boolean(highlight) || hasMark
  const copiedLabel = t('extras.code.copied', 'Copied')
  const style: CodeEditorVars = {
    '--gds-ce-bar': bar + 'px',
    '--gds-ce-err': (errorLine ?? 1) - 1,
    '--gds-ce-rows': rows,
    '--gds-ce-tab': tabSize
  }

  inputReport(props, '')

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
    }
  }, [])

  function syncScroll(): void {
    const element = ownRef.current

    if (!element) {
      return
    }

    if (gutterRef.current) {
      gutterRef.current.style.transform = 'translateY(' + -element.scrollTop + 'px)'
    }

    if (stageRef.current) {
      stageRef.current.style.transform = 'translate(' + -element.scrollLeft + 'px,' + -element.scrollTop + 'px)'
    }
  }

  useIsoLayoutEffect(() => {
    const element = ownRef.current

    if (!element) {
      return
    }

    const pending = selectionRef.current

    if (pending && pending.value === element.value) {
      element.setSelectionRange(pending.start, pending.end)
    }

    selectionRef.current = null
    syncScroll()
    setBar(element.scrollWidth > element.clientWidth ? element.offsetHeight - element.clientHeight : 0)
  })

  function setText(next: string): void {
    setValue(next)
    props.onValueChange?.(next)
  }

  function onChange(event: ReactChangeEvent<HTMLTextAreaElement>): void {
    if (props.locked) {
      return
    }

    setValue(event.target.value)
    inputCall(props, 'onChange', event)
    props.onValueChange?.(event.target.value)
  }

  // Replaces only the changed range with execCommand, which keeps the native undo stack.
  // Without it the value is set directly and the selection is restored after the render.
  function applyEdit(element: HTMLTextAreaElement, edit: CodeEdit): void {
    const change = codeDiff(element.value, edit.value)
    let isDone = false

    if (change.start === change.end && !change.insert) {
      element.setSelectionRange(edit.start, edit.end)

      return
    }

    element.setSelectionRange(change.start, change.end)

    try {
      isDone = change.insert
        ? element.ownerDocument.execCommand('insertText', false, change.insert)
        : element.ownerDocument.execCommand('delete')
    } catch {
      isDone = false
    }

    if (isDone) {
      element.setSelectionRange(edit.start, edit.end)

      return
    }

    selectionRef.current = edit
    setText(edit.value)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (event.defaultPrevented || props.locked || props.disabled) {
      return
    }

    if (CODE_EDITOR_MODIFIERS.includes(event.key)) {
      return
    }

    const element = event.currentTarget
    const hasModifier = event.ctrlKey || event.metaKey || event.altKey
    const wasEscaped = isEscapedRef.current

    isEscapedRef.current = event.key === 'Escape'

    if (hasModifier) {
      return
    }

    if (event.key === 'Tab') {
      if (wasEscaped) {
        return
      }

      event.preventDefault()

      const start = element.selectionStart
      const end = element.selectionEnd
      const edit = event.shiftKey
        ? codeOutdent(element.value, start, end, tabSize)
        : codeIndent(element.value, start, end, tabSize)

      applyEdit(element, edit)

      return
    }

    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      const start = element.selectionStart
      const edit = codeNewline(element.value, start, element.selectionEnd)

      if (edit.start - start > 1) {
        event.preventDefault()
        applyEdit(element, edit)
      }
    }
  }

  function onBlur(event: React.FocusEvent<HTMLTextAreaElement>): void {
    isEscapedRef.current = false
    inputCall(props, 'onBlur', event)
  }

  function onWheel(event: React.WheelEvent<HTMLDivElement>): void {
    if (ownRef.current) {
      ownRef.current.scrollTop += event.deltaY
    }
  }

  function onCopy(): void {
    copyText(value).then((isOk) => {
      if (!isOk) {
        return
      }

      setIsCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setIsCopied(false)
      }, CODE_EDITOR_COPIED_MS)
    })
  }

  const attrs = inputAttrs(props, id, {
    'aria-label': props.label ? undefined : title,
    autoCapitalize: 'off',
    autoComplete: 'off',
    autoCorrect: 'off',
    spellCheck: false,
    wrap: 'off'
  })
  const lineId = id + '-line'

  if (hasMark) {
    attrs['aria-describedby'] = [attrs['aria-describedby'], lineId].filter(Boolean).join(' ')
  }

  const body = h('div', {
    className: cx('gds-ce', lineNumbers && 'has-lines', highlight && 'has-highlight', props.disabled && 'is-disabled'),
    style
  },
    hasHead && h('div', { className: 'gds-cb-head' },
      h('span', { className: 'gds-cb-title' }, title),
      hasCopy && h(Button, {
        disabled: props.disabled,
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
    h('div', { className: 'gds-ce-body' },
      lineNumbers && h('div', {
        'aria-hidden': true,
        className: 'gds-ce-gutter',
        onWheel
      },
        h('div', {
          ref: gutterRef,
          className: 'gds-ce-nums'
        },
          renderCodeEditorNumber(count, hasMark ? errorLine : undefined)
        )
      ),
      h('div', { className: 'gds-ce-main' },
        hasLayer && h('div', {
          'aria-hidden': true,
          className: 'gds-ce-layer'
        },
          h('div', {
            ref: stageRef,
            className: 'gds-ce-stage'
          },
            hasMark && h('div', { className: 'gds-ce-band' }),
            highlight && h('pre', { className: 'gds-ce-pre' },
              h('code', { className: language ? 'language-' + language : undefined }, highlight(value))
            )
          )
        ),
        h('textarea', {
          ...attrs,
          ref: setRef,
          className: cx('gds-ce-input gds-scroll', language && 'language-' + language),
          value,
          onBlur,
          onChange,
          onKeyDown,
          onScroll: syncScroll
        })
      )
    ),
    hasMark && h('span', {
      className: 'gds-sr',
      id: lineId
    },
      t('extras.code.line', { n: errorLine })
    )
  )

  return inputWrap(props, id, body)
}

const CodeEditor: InputComponent<CodeEditorProps, HTMLTextAreaElement> =
  inputField<string, HTMLTextAreaElement, CodeEditorProps>(CodeEditorField, { empty: '' })

export { CodeEditor }
