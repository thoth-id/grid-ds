import { audioDb, audioSendMeter } from '../../../../core/src/audio'
import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Fader } from '../Fader/Fader'
import { IconButton } from '../IconButton/IconButton'
import { Knob } from '../Knob/Knob'
import { Meter } from '../Meter/Meter'
import type { MeterValue } from '../Meter/Meter'
import { Toggle } from '../Toggle/Toggle'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

export interface SendMatrixRow {
  description?: string
  icon?: IconName
  id: string
  label: string
  level?: MeterValue
  muted?: boolean
}

export interface SendMatrixColumn {
  description?: string
  hidden?: boolean
  icon?: IconName
  id: string
  label: string
}

export interface SendMatrixCell {
  level: number
  on: boolean
}

export type SendMatrixRowCells = Record<string, SendMatrixCell>

export type SendMatrixValue = Record<string, SendMatrixRowCells>

export interface SendMatrixProps {
  className?: string
  columns: SendMatrixColumn[]
  control?: 'fader' | 'knob'
  defaultValue?: SendMatrixValue
  label: string
  master?: Record<string, number>
  masterLabel?: string
  rowActions?: (row: SendMatrixRow) => ReactNode
  rows: SendMatrixRow[]
  unit?: 'db' | 'percent'
  value?: SendMatrixValue
  onHiddenChange?: (columnId: string, hidden: boolean) => void
  onMasterChange?: (next: Record<string, number>) => void
  onValueChange?: (next: SendMatrixValue) => void
}

type SendMatrixVars = CSSProperties & Record<`--${string}`, string | number>

const SEND_MATRIX_HIDDEN_WIDTH = 48

const SEND_MATRIX_KNOB_WIDTH = 168

const SEND_MATRIX_FADER_WIDTH = 216

const SEND_MATRIX_ROW_HEAD_WIDTH = 208

function hasSendMatrixLevel(level: MeterValue | null | undefined): level is MeterValue {
  return level !== undefined && level !== null
}

function SendMatrix(props: SendMatrixProps): ReactElement {
  const {
    className,
    columns,
    control: controlType,
    defaultValue: defaultValueProp,
    label,
    master,
    masterLabel: masterLabelProp,
    rowActions,
    rows,
    unit: unitProp,
    value: valueProp,
    onHiddenChange,
    onMasterChange,
    onValueChange
  } = props
  const defaultValue = defaultValueProp || {}
  const unit = unitProp || 'percent'
  const t = useT()
  const isPercent = unit === 'percent'
  const faderUnit = isPercent ? 'percent' : 'db'
  const isKnob = controlType === 'knob'
  const low = isPercent ? 0 : -60
  const high = isPercent ? 100 : 6
  const step = isPercent ? 1 : 0.5
  const [value, setValue] = useControlled<SendMatrixValue>(
    valueProp,
    defaultValue
  )
  const columnWidth = isKnob ? SEND_MATRIX_KNOB_WIDTH : SEND_MATRIX_FADER_WIDTH
  const widths = columns.map((column) => {
    if (column.hidden) {
      return `${SEND_MATRIX_HIDDEN_WIDTH}px`
    }

    return `minmax(${columnWidth}px,1fr)`
  })
  const template = `minmax(208px,240px) ${widths.join(' ')}`
  const minWidth = SEND_MATRIX_ROW_HEAD_WIDTH + columns.reduce(
    (total, column) => {
      return total + (column.hidden ? SEND_MATRIX_HIDDEN_WIDTH : columnWidth)
    },
    0
  )
  const masterLabel = masterLabelProp || t('smx.master')
  const tableStyle: SendMatrixVars = {
    '--gds-cols': template,
    gridTemplateColumns: template,
    minWidth: `${minWidth}px`
  }

  function formatLevel(level: number): string {
    if (isPercent) {
      return `${level}%`
    }

    return audioDb(level, low)
  }

  function getCell(
    row: SendMatrixRow,
    column: SendMatrixColumn
  ): SendMatrixCell {
    return value[row.id]?.[column.id] ?? {
      level: 0,
      on: false
    }
  }

  function patch(
    row: SendMatrixRow,
    column: SendMatrixColumn,
    change: Partial<SendMatrixCell>
  ): void {
    const next = {
      ...value,
      [row.id]: {
        ...value[row.id],
        [column.id]: {
          ...getCell(row, column),
          ...change
        }
      }
    }

    setValue(next)
    onValueChange?.(next)
  }

  function getMeter(
    row: SendMatrixRow,
    cell: SendMatrixCell,
    isOff: boolean
  ): MeterValue | undefined {
    if (isKnob || !hasSendMatrixLevel(row.level)) {
      return undefined
    }

    if (isOff) {
      return low
    }

    const meter = audioSendMeter(row.level, cell.level, faderUnit, -60)

    if (Array.isArray(meter)) {
      return [meter[0], meter[1]]
    }

    return meter
  }

  function renderControl(
    controlLabel: string,
    level: number,
    isOff: boolean,
    onLevelChange: (level: number) => void,
    meter?: MeterValue
  ): ReactElement {
    if (isKnob) {
      return h(Knob, {
        'aria-label': controlLabel,
        disabled: isOff,
        format: formatLevel,
        layout: 'inline',
        max: high,
        min: low,
        size: 'sm',
        step,
        value: level,
        onValueChange: onLevelChange
      })
    }

    return h(Fader, {
      disabled: isOff,
      label: controlLabel,
      meter,
      meterProps: {
        peak: false,
        segments: 24,
        thickness: 6
      },
      orientation: 'horizontal',
      unit: faderUnit,
      value: level,
      onValueChange: onLevelChange
    })
  }

  function renderHead(column: SendMatrixColumn): ReactElement {
    const isHidden = Boolean(column.hidden)
    const actionKey = isHidden ? 'smx.show' : 'smx.hide'
    const action = t(actionKey, {
      column: column.label
    })

    function onToggleHidden(): void {
      onHiddenChange?.(column.id, !isHidden)
    }

    return h('div', {
      key: column.id,
      className: cx('gds-smx-c gds-smx-head', isHidden && 'is-hidden'),
      role: 'columnheader'
    },
      column.icon && h(Icon, { name: column.icon }),
      !isHidden && h('div', { className: 'gds-smx-txt' },
        h('span', { className: 'gds-smx-lab' },
          column.label
        ),
        column.description && h('span', { className: 'gds-smx-desc' },
          column.description
        )
      ),
      isHidden && h('span', { className: 'gds-smx-sr' },
        column.label
      ),
      h(IconButton, {
        'aria-label': action,
        icon: isHidden ? 'visibility' : 'visibility_off',
        size: 'sm',
        title: action,
        variant: 'ghost',
        onClick: onToggleHidden
      })
    )
  }

  function renderCell(
    row: SendMatrixRow,
    column: SendMatrixColumn
  ): ReactElement {
    if (column.hidden) {
      return h('div', {
        key: column.id,
        className: 'gds-smx-c gds-smx-off-col',
        role: 'cell'
      })
    }

    const cell = getCell(row, column)
    const controlLabel = t('smx.send', {
      column: column.label,
      row: row.label
    })
    const isOff = !cell.on || Boolean(row.muted)
    const meter = getMeter(row, cell, isOff)

    function onLevelChange(level: number): void {
      patch(row, column, { level })
    }

    function onToggle(isOn: boolean): void {
      patch(row, column, { on: isOn })
    }

    return h('div', {
      key: column.id,
      className: 'gds-smx-c gds-smx-cell',
      role: 'cell'
    },
      h('div', { className: cx('gds-smx-ctl', isOff && 'is-off') },
        renderControl(controlLabel, cell.level, isOff, onLevelChange, meter)
      ),
      h(Toggle, {
        'aria-label': controlLabel,
        icon: cell.on ? 'volume_up' : 'volume_off',
        pressed: cell.on,
        size: 'sm',
        onPressedChange: onToggle
      })
    )
  }

  function renderRow(row: SendMatrixRow): ReactElement {
    return h('div', {
      key: row.id,
      className: cx('gds-smx-r', row.muted && 'is-muted'),
      role: 'row'
    },
      h('div', {
        className: 'gds-smx-c gds-smx-rowhead',
        role: 'rowheader'
      },
        row.icon && h('span', {
          'aria-hidden': true,
          className: 'gds-smx-tile'
        },
          h(Icon, { name: row.icon })
        ),
        h('div', { className: 'gds-smx-txt' },
          h('span', { className: 'gds-smx-lab' },
            row.label
          ),
          row.description && h('span', { className: 'gds-smx-desc' },
            row.description
          ),
          hasSendMatrixLevel(row.level) && h(Meter, {
            className: 'gds-smx-lvl',
            label: t('strip.level', { name: row.label }),
            orientation: 'horizontal',
            peak: false,
            segments: 24,
            thickness: 4,
            value: row.level
          })
        ),
        rowActions && h('div', { className: 'gds-smx-act' },
          rowActions(row)
        )
      ),
      columns.map((column) => renderCell(row, column))
    )
  }

  function renderMasterCell(
    masterValues: Record<string, number>,
    column: SendMatrixColumn
  ): ReactElement {
    if (column.hidden) {
      return h('div', {
        key: column.id,
        className: 'gds-smx-c gds-smx-off-col',
        role: 'cell'
      })
    }

    const controlLabel = t('smx.masterOf', {
      column: column.label,
      master: masterLabel
    })

    function onLevelChange(level: number): void {
      onMasterChange?.({
        ...masterValues,
        [column.id]: level
      })
    }

    return h('div', {
      key: column.id,
      className: 'gds-smx-c gds-smx-cell',
      role: 'cell'
    },
      h('div', { className: 'gds-smx-ctl' },
        renderControl(controlLabel, masterValues[column.id] ?? 0, false, onLevelChange)
      )
    )
  }

  function renderMasterRow(masterValues: Record<string, number>): ReactElement {
    return h('div', {
      className: 'gds-smx-r gds-smx-master',
      role: 'row'
    },
      h('div', {
        className: 'gds-smx-c gds-smx-rowhead',
        role: 'rowheader'
      },
        h('span', { className: 'gds-smx-lab' },
          masterLabel
        )
      ),
      columns.map((column) => renderMasterCell(masterValues, column))
    )
  }

  const hasMaster = master !== undefined && master !== null

  return h('div', { className: cx('gds-smx', className) },
    h('div', {
      'aria-label': label,
      className: 'gds-smx-t',
      role: 'table',
      style: tableStyle
    },
      h('div', {
        className: 'gds-smx-r',
        role: 'row'
      },
        h('div', {
          className: 'gds-smx-c gds-smx-corner',
          role: 'columnheader'
        },
          t('smx.source')
        ),
        columns.map(renderHead)
      ),
      rows.map(renderRow),
      hasMaster && renderMasterRow(master)
    )
  )
}

export { SendMatrix }
