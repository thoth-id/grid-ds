import { fileAccept, fileList, fileSame, fileSize } from '../../../../core/src/files'
import { cx } from '../../../../core/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { Input } from '../Input/Input'
import { Progress } from '../Progress/Progress'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { inputChain, inputField, inputId, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputComponent } from '../../shared/input'
import { pickerAttrs } from '../../shared/pickers'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  DragEvent,
  ForwardedRef,
  ReactElement,
  RefAttributes
} from 'react'

export type FileProgressStatus =
  | 'done'
  | 'error'
  | 'uploading'

export interface FileProgress {
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string
  status?: FileProgressStatus
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number
}

export interface InputFileOwnProps {
  /**
   * Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the
   * dialog and dropped files.
   */
  accept?: readonly string[] | '*'
  maxFiles?: number
  /** Bytes */
  maxSize?: number
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'button' | 'dropzone'
}

export interface InputFileSingleOwnProps extends InputFileOwnProps {
  multiple?: false
}

export interface InputFileMultipleOwnProps extends InputFileOwnProps {
  multiple: true
}

type InputFileButton = ButtonHTMLAttributes<HTMLButtonElement>

/** Native attributes of the browse button */
export type InputFileNative = Omit<InputFileButton, 'type'>

/** One file: the value is a `File` or `null` */
export type InputFileSingleProps = InputBaseProps<
  File | null,
  HTMLButtonElement,
  InputFileSingleOwnProps,
  InputFileNative
>

/** Several files: the value is a `File[]` */
export type InputFileMultipleProps = InputBaseProps<
  File[],
  HTMLButtonElement,
  InputFileMultipleOwnProps,
  InputFileNative
>

export type InputFileProps = InputFileSingleProps | InputFileMultipleProps

interface InputFileHostOwnProps extends InputFileOwnProps {
  multiple?: boolean
}

// One body for both shapes: the value is a File or null, or an array when `multiple`.
type InputFileHost = InputBaseProps<File | File[] | null, HTMLButtonElement, InputFileHostOwnProps, InputFileNative>

function getInputFileEmpty(props: InputFileHost): File[] | null {
  return props.multiple ? [] : null
}

function hasInputFileTypes(event: DragEvent<HTMLElement>): boolean {
  const types = event.dataTransfer.types || []

  return Array.prototype.indexOf.call(types, 'Files') >= 0
}

function InputFileField(
  props: InputFileHost,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    accept,
    defaultValue,
    disabled,
    locked,
    maxFiles,
    maxSize,
    multiple,
    name,
    progress: progressProp,
    required,
    value: controlledValue,
    variant,
    onValueChange
  } = props
  const progress = progressProp || {}
  const t = useT()
  const id = inputId(props)
  const isMultiple = Boolean(multiple)
  const emptyValue = isMultiple ? [] : null
  const initial = defaultValue === undefined ? emptyValue : defaultValue
  const [value, setValue] = useControlled(controlledValue, initial)
  const files = fileList(value)
  const [rejected, setRejected] = useState<string[]>([])
  const [isOver, setIsOver] = useState(false)
  const nativeRef = useRef<HTMLInputElement>(null)
  const isCompact = variant === 'button'
  const filter = fileAccept(Array.isArray(accept) ? accept.slice() : undefined)
  const isFrozen = locked || disabled

  function mirror(list: File[]): void {
    const element = nativeRef.current

    const isUnsupported = typeof DataTransfer === 'undefined'

    if (!element || isUnsupported) {
      return
    }

    const current = Array.from(element.files ?? [])
    const hasSameLength = current.length === list.length
    const hasSameFiles = current.every((file, index) => file === list[index])
    const isSame = hasSameLength && hasSameFiles

    if (isSame) {
      return
    }

    const transfer = new DataTransfer()

    for (const file of list) {
      transfer.items.add(file)
    }

    element.files = transfer.files
  }

  useEffect(() => {
    mirror(files)
  })

  function commit(next: File[]): void {
    let result: File | File[] | null = next

    if (!isMultiple) {
      result = next[0] || null
    }

    setValue(result)
    onValueChange?.(result)
  }

  function add(list: ArrayLike<File>): void {
    if (isFrozen) {
      return
    }

    const base = isMultiple ? files.slice() : []
    const limit = isMultiple ? maxFiles : 1
    const sizeLimit = maxSize ?? Infinity
    const bad: string[] = []
    let added = 0

    for (const file of Array.from(list)) {
      if (!filter.allows(file)) {
        bad.push(t('fileInput.rejectType', { name: file.name }))
        continue
      }

      if (file.size > sizeLimit) {
        bad.push(t('fileInput.rejectSize', {
          name: file.name,
          size: fileSize(sizeLimit)
        }))
        continue
      }

      if (base.some((item) => fileSame(item, file))) {
        continue
      }

      if (base.length >= (limit ?? Infinity)) {
        if (limit === 1) {
          bad.push(t('fileInput.rejectOne', { name: file.name }))
        } else {
          bad.push(t('fileInput.rejectLimit', {
            name: file.name,
            n: limit
          }))
        }

        continue
      }

      base.push(file)
      added++
    }

    setRejected(bad)

    if (added) {
      commit(base)
    }
  }

  function removeAt(index: number): void {
    if (locked) {
      return
    }

    setRejected([])
    commit(files.filter((item, position) => position !== index))
  }

  function onBrowse(): void {
    if (!isFrozen) {
      nativeRef.current?.click()
    }
  }

  function onClearAll(): void {
    setRejected([])
    commit([])
  }

  function onNativeChange(event: ChangeEvent<HTMLInputElement>): void {
    const selected = Array.from(event.target.files ?? [])

    event.target.value = ''
    add(selected)
    mirror(files)
  }

  function onDragEnter(event: DragEvent<HTMLDivElement>): void {
    if (!hasInputFileTypes(event)) {
      return
    }

    event.preventDefault()

    if (!isFrozen) {
      setIsOver(true)
    }
  }

  function onDragOver(event: DragEvent<HTMLDivElement>): void {
    if (!hasInputFileTypes(event)) {
      return
    }

    event.preventDefault()
    event.dataTransfer.dropEffect = isFrozen ? 'none' : 'copy'

    if (!isFrozen) {
      setIsOver(true)
    }
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>): void {
    const related = event.relatedTarget
    const isInside = related instanceof Node && event.currentTarget.contains(related)

    if (!isInside) {
      setIsOver(false)
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    setIsOver(false)
    add(event.dataTransfer.files)
  }

  function getCompactLabel(): string {
    if (!files.length) {
      return t('fileInput.none')
    }

    if (files.length === 1) {
      return files[0].name
    }

    return t('fileInput.count', { n: files.length })
  }

  function getRemoveLabel(): string {
    if (files.length === 1) {
      return t('fileInput.remove', { name: files[0].name })
    }

    return t('fileInput.removeAll')
  }

  const native = h('input', {
    ref: nativeRef,
    accept: filter.attr,
    'aria-hidden': true,
    className: 'gds-file-native',
    disabled: disabled || undefined,
    multiple: isMultiple,
    name,
    required: required || undefined,
    tabIndex: -1,
    type: 'file',
    onChange: onNativeChange
  })
  const trigger: InputFileButton & RefAttributes<HTMLButtonElement> = {
    ...pickerAttrs(props, id),
    ref,
    'aria-disabled': locked || undefined,
    'aria-readonly': undefined,
    onClick: inputChain(props, 'onClick', onBrowse)
  }

  function renderCompact(): ReactElement {
    const label = getCompactLabel()

    return h('div', { className: 'gds-file-btn' },
      native,
      h('button', {
        ...trigger,
        className: 'gds-btn gds-btn--secondary gds-btn--md',
        type: 'button'
      },
        h(Icon, { name: 'upload' }),
        t(isMultiple ? 'fileInput.chooseMany' : 'fileInput.chooseOne')
      ),
      h('span', {
        className: cx('gds-file-btn-name', !files.length && 'is-empty'),
        title: label
      },
        label
      ),
      files.length > 0 && !locked && h(IconButton, {
        'aria-label': getRemoveLabel(),
        disabled,
        icon: 'close',
        size: 'sm',
        variant: 'ghost',
        onClick: onClearAll
      })
    )
  }

  function renderDropzone(): ReactElement {
    const dropText = `${t('fileInput.drop')} `

    return h('div', {
      className: cx('gds-drop', isOver && 'is-over', disabled && 'is-disabled'),
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop
    },
      native,
      h(Icon, {
        className: 'gds-drop-icon',
        name: 'upload'
      }),
      h('div', { className: 'gds-drop-text' },
        dropText,
        h('button', {
          ...trigger,
          className: 'gds-drop-browse',
          type: 'button'
        },
          t('fileInput.browse')
        )
      )
    )
  }

  function renderStatus(state: FileProgress, isBusy: boolean): ReactElement {
    const hasValue = state.value !== undefined && state.value !== null
    const doneIcon = h(Icon, {
      key: 'i',
      name: 'check'
    })
    const className = cx(
      'gds-file-status',
      state.status === 'done' && 'is-done',
      state.status === 'error' && 'is-error'
    )

    return h('span', { className },
      isBusy && hasValue && h('span', { className: 'gds-mono gds-tnum' }, `${Math.round(state.value ?? 0)}%`),
      state.status === 'done' && [doneIcon, state.message || t('fileInput.uploaded')],
      state.status === 'error' && (state.message || t('fileInput.failed'))
    )
  }

  function renderFile(file: File, index: number): ReactElement {
    const state = progress[file.name]
    const stateValue = state?.value
    const hasStateValue = stateValue !== undefined && stateValue !== null
    const isUploading = state?.status === 'uploading'
    const isPending = state !== undefined && !state.status && hasStateValue
    const isBusy = isUploading || isPending

    function onRemove(): void {
      removeAt(index)
    }

    return h('li', {
      key: file.name + index,
      className: 'gds-file'
    },
      h(Icon, {
        className: 'gds-file-icon',
        name: 'description'
      }),
      h('span', {
        className: 'gds-file-name',
        title: file.name
      },
        file.name
      ),
      h('span', { className: 'gds-file-size gds-mono' }, fileSize(file.size)),
      state && renderStatus(state, isBusy),
      !locked && h(IconButton, {
        'aria-label': t('fileInput.remove', { name: file.name }),
        disabled,
        icon: 'close',
        size: 'sm',
        variant: 'ghost',
        onClick: onRemove
      }),
      isBusy && h(Progress, {
        className: 'gds-file-bar',
        label: t('fileInput.uploading', { name: file.name }),
        value: stateValue
      })
    )
  }

  function renderRejected(message: string, index: number): ReactElement {
    return h('p', { key: index }, message)
  }

  const control = isCompact ? renderCompact() : renderDropzone()
  const content = h(React.Fragment, null,
    control,
    rejected.length > 0 && h('div', {
      className: 'gds-file-rejected gds-error',
      role: 'alert'
    },
      rejected.map(renderRejected)
    ),
    !isCompact && files.length > 0 && h('ul', {
      'aria-label': t('fileInput.list'),
      className: 'gds-files'
    },
      files.map(renderFile)
    )
  )

  return inputWrap(props, id, content)
}

const InputFile = inputField<File | File[] | null, HTMLButtonElement, InputFileHost>(
  InputFileField,
  {
    empty: getInputFileEmpty,
    pick: true
  }
) as InputComponent<InputFileProps, HTMLButtonElement>

Input.File = InputFile

export { InputFile }
