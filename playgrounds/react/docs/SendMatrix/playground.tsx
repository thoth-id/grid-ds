import { SendMatrix, Toggle } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { SendMatrixProps, SendMatrixValue } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ReactElement } from 'react'

type SendMatrixValues = {
  control: NonNullable<SendMatrixProps['control']>
  levels: boolean
  master: boolean
  rowActions: boolean
  unit: NonNullable<SendMatrixProps['unit']>
}

const SOURCES = [
  { id: 'mic', label: 'Mic', level: -14 },
  { id: 'music', label: 'Music', level: -22 }
]

const MIXES = [
  { id: 'phones', label: 'Phones' },
  { id: 'stream', label: 'Stream' }
]

function getSends(unit: SendMatrixValues['unit']): SendMatrixValue {
  const [high, low] = unit === 'db' ? [0, -12] : [80, 40]

  return {
    mic: { phones: { level: low, on: true }, stream: { level: high, on: true } },
    music: { phones: { level: high, on: true }, stream: { level: low, on: false } }
  }
}

function getRows(values: SendMatrixValues, muted: string[]): SendMatrixProps['rows'] {
  return SOURCES.map((source) => ({
    id: source.id,
    label: source.label,
    level: values.levels ? source.level : undefined,
    muted: muted.includes(source.id)
  }))
}

function formatSends(unit: SendMatrixValues['unit']): string {
  return Object.entries(getSends(unit)).map(([row, cells]) => {
    const text = Object.entries(cells)
      .map(([column, cell]) => `    ${column}: { level: ${cell.level}, on: ${cell.on} }`)
      .join(',\n')

    return `  ${row}: {\n${text}\n  }`
  }).join(',\n')
}

function getCode(values: SendMatrixValues): string {
  const rows = SOURCES.map((source) => {
    const level = values.levels ? `, level: ${source.level}` : ''

    return `  { id: '${source.id}', label: '${source.label}'${level} }`
  }).join(',\n')
  const columns = MIXES.map((mix) => `  { id: '${mix.id}', label: '${mix.label}' }`).join(',\n')
  const state = [
    '  const [hidden, setHidden] = useState<string[]>([])',
    values.master && '  const [master, setMaster] = useState<Record<string, number>>({})',
    values.rowActions && '  const [muted, setMuted] = useState<string[]>([])'
  ].filter((line): line is string => Boolean(line)).join('\n')
  const props = [
    'columns={columns}',
    values.control === 'knob' && 'control="knob"',
    'defaultValue={SENDS}',
    'label="Sends"',
    values.master && 'master={master}',
    values.rowActions && 'rowActions={renderMute}',
    values.rowActions ? 'rows={ROWS.map((row) => ({ ...row, muted: muted.includes(row.id) }))}' : 'rows={ROWS}',
    values.unit === 'db' && 'unit="db"',
    'onHiddenChange={toggleColumn}',
    values.master && 'onMasterChange={setMaster}'
  ].filter((prop): prop is string => Boolean(prop))
  const mute = values.rowActions
    ? `
  function renderMute(row: SendMatrixRow) {
    const isMuted = muted.includes(row.id)

    return (
      <Toggle
        aria-label={\`Mute \${row.label}\`}
        icon="volume_off"
        pressed={isMuted}
        size="sm"
        onPressedChange={(isOn) => {
          const others = muted.filter((id) => id !== row.id)

          setMuted(isOn ? [...others, row.id] : others)
        }}
      />
    )
  }
`
    : ''
  const names = values.rowActions ? 'SendMatrix, Toggle' : 'SendMatrix'
  const types = values.rowActions ? "\nimport type { SendMatrixRow } from '@thoth-dev/grid-ds'" : ''

  return `import { ${names} } from '@thoth-dev/grid-ds'
import { useState } from 'react'${types}

const ROWS = [
${rows}
]

const COLUMNS = [
${columns}
]

const SENDS = {
${formatSends(values.unit)}
}

export default function Sends() {
${state}
  const columns = COLUMNS.map((column) => {
    return { ...column, hidden: hidden.includes(column.id) }
  })

  function toggleColumn(id: string, isHidden: boolean) {
    setHidden(isHidden ? [...hidden, id] : hidden.filter((item) => item !== id))
  }
${mute}
  return (
${formatTag('SendMatrix', props, true).replace(/^/gm, '    ')}
  )
}`
}

function SendMatrixDemo(props: { values: SendMatrixValues }): ReactElement {
  const {
    values
  } = props
  const [hidden, setHidden] = useState<string[]>([])
  const [master, setMaster] = useState<Record<string, number>>({})
  const [muted, setMuted] = useState<string[]>([])

  return (
    <SendMatrix
      columns={MIXES.map((mix) => ({ ...mix, hidden: hidden.includes(mix.id) }))}
      control={values.control}
      defaultValue={getSends(values.unit)}
      label={'Sends'}
      master={values.master ? master : undefined}
      rowActions={values.rowActions
        ? (row) => (
          <Toggle
            aria-label={`Mute ${row.label}`}
            icon={'volume_off'}
            pressed={muted.includes(row.id)}
            size={'sm'}
            onPressedChange={(isOn) => setMuted(isOn ? [...muted, row.id] : muted.filter((id) => id !== row.id))}
          />
        )
        : undefined}
      rows={getRows(values, values.rowActions ? muted : [])}
      unit={values.unit}
      onHiddenChange={(id, isHidden) => setHidden(isHidden ? [...hidden, id] : hidden.filter((item) => item !== id))}
      onMasterChange={setMaster}
    />
  )
}

function SendMatrixPreview(props: { values: SendMatrixValues }): ReactElement {
  const {
    values
  } = props

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      {/* The levels of the two units differ, so a change of unit starts over. */}
      <SendMatrixDemo
        key={values.unit}
        values={values}
      />
    </div>
  )
}

export const playground = definePlayground<SendMatrixValues>({
  controls: [
    { name: 'control', options: ['fader', 'knob'], type: 'segmented' },
    { name: 'unit', options: ['percent', 'db'], type: 'segmented' },
    { name: 'levels', type: 'switch' },
    { name: 'master', type: 'switch' },
    { name: 'rowActions', type: 'switch' }
  ],
  initial: {
    control: 'fader',
    levels: true,
    master: false,
    rowActions: false,
    unit: 'percent'
  },
  isSingleTheme: true,
  isWide: true,
  preview: SendMatrixPreview,
  code: getCode
})
