import { Table } from '@thoth-dev/grid-ds'
import type { ApiRow, KeyRow, Language, MouseRow } from './page'
import type { ReactElement, ReactNode } from 'react'

function renderCode(text: string): ReactElement {
  return (
    <code
      key={text}
      className={'gds-code'}
    >
      {text}
    </code>
  )
}

function renderName(row: ApiRow): ReactElement {
  return (
    <span className={'types'}>
      {renderCode(row.name)}
      {row.required && (
        <span className={'required'}>
          {'required'}
        </span>
      )}
    </span>
  )
}

function renderDefault(row: ApiRow): ReactElement | null {
  if (row.def) {
    return renderCode(row.def)
  }

  if (row.required) {
    return null
  }

  return (
    <span className={'muted'}>
      {'Not set'}
    </span>
  )
}

const NAME_COLUMN = {
  key: 'name',
  width: 152,
  render: renderName
}

const API_COLUMNS = [
  {
    key: 'types',
    label: 'Type',
    width: 216,
    render: (row: ApiRow) => (
      <div className={'types'}>
        {row.types.map(renderCode)}
      </div>
    )
  },
  {
    key: 'def',
    label: 'Default',
    width: 112,
    render: renderDefault
  },
  {
    key: 'text',
    label: 'Description'
  }
]

const KEY_COLUMNS = [
  {
    key: 'keys',
    label: 'Key',
    width: 160,
    render: (row: KeyRow) => <Keys keys={row.keys} />
  },
  {
    key: 'text',
    label: 'What it does'
  }
]

const MOUSE_COLUMNS = [
  {
    key: 'gesture',
    label: 'Action',
    width: 208,
    render: (row: MouseRow) => (
      <Keys keys={row.gesture}>
        {row.target}
      </Keys>
    )
  },
  {
    key: 'text',
    label: 'What it does'
  }
]

function Keys(props: { children?: ReactNode, keys: string[] }): ReactElement {
  const {
    children,
    keys
  } = props

  return (
    <div className={'types'}>
      {keys.map((key) => (
        <kbd
          key={key}
          className={'gds-kbd'}
        >
          {key}
        </kbd>
      ))}
      {children}
    </div>
  )
}

/** The same rows as a table and as a list: the style sheet shows the one that fits the width. */
export function ApiRows(props: { caption: string, language: Language, rows: ApiRow[] }): ReactElement {
  const {
    caption,
    language,
    rows
  } = props

  return (
    <>
      <div className={'api-table'}>
        <Table
          caption={caption}
          columns={[{ ...NAME_COLUMN, label: language === 'rust' ? 'Method' : 'Prop' }, ...API_COLUMNS]}
          rows={rows.map((row) => ({ ...row, id: row.name }))}
        />
      </div>
      <ul className={'api-list'}>
        {rows.map((row) => (
          <li key={row.name}>
            {renderName(row)}
            <p>
              {row.text}
            </p>
            <div className={'types'}>
              {row.types.map(renderCode)}
            </div>
            {row.def && (
              <div className={'types'}>
                <span className={'muted'}>
                  {'Default'}
                </span>
                {renderCode(row.def)}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export function KeyTable(props: { rows: KeyRow[] }): ReactElement {
  const {
    rows
  } = props

  return (
    <Table
      caption={'Keyboard'}
      columns={KEY_COLUMNS}
      rows={rows.map((row) => ({ ...row, id: row.keys.join('+') }))}
    />
  )
}

export function MouseTable(props: { rows: MouseRow[] }): ReactElement {
  const {
    rows
  } = props

  return (
    <Table
      caption={'Mouse'}
      columns={MOUSE_COLUMNS}
      rows={rows.map((row) => ({ ...row, id: [...row.gesture, row.target].join('+') }))}
    />
  )
}
