import { Button } from '@thoth-dev/grid-ds'
import { useEffect, useMemo, useState } from 'react'
import { Code, CopyButton } from './Code'
import { ControlRow } from './Control'
import { readValues, writeValues } from './controls'
import type { Control, Values } from './controls'
import { Frame } from './Frame'
import { Live } from './Live'
import type { PagePlayground, PlaygroundProps, Theme } from './page'
import type { ComponentType, ReactElement, ReactNode } from 'react'

const THEMES: { label: string, theme: Theme }[] = [
  { label: 'Light', theme: 'light' },
  { label: 'Dark', theme: 'dark' }
]

export interface PlaygroundConfig<V> {
  controls: Control<V>[]
  initial: V
  /** Runs the preview in a frame, for layers that cover the window. */
  isFramed?: boolean
  /** Shows the preview once, in the theme of the page, for a component too large to show in light and dark. */
  isSingleTheme?: boolean
  /** Puts the controls under the preview, for a component too wide to sit beside them. */
  isWide?: boolean
  preview: ComponentType<{ values: V }>
  code: (values: V) => string
}

export function definePlayground<V extends Values<V>>(config: PlaygroundConfig<V>): PagePlayground {
  const {
    controls,
    initial,
    isFramed,
    isSingleTheme,
    isWide,
    preview: Component,
    code
  } = config

  function Panel(props: PlaygroundProps): ReactElement {
    const {
      density,
      name,
      query,
      theme
    } = props
    const [values, setValues] = useState(() => readValues(controls, initial, query))
    const saved = writeValues(controls, initial, values)
    const hash = saved ? `#${name}?${saved}` : `#${name}`
    const source = code(values)

    useEffect(() => {
      // The link of a page shown alone is a section anchor, which must stay.
      if (!location.search.includes('only=')) {
        history.replaceState(null, '', hash)
      }
    }, [hash])

    function renderPreview(): ReactElement {
      if (isFramed) {
        return (
          <Frame
            density={density}
            name={name}
            query={saved}
            theme={theme}
          />
        )
      }

      if (isSingleTheme) {
        return (
          <Live density={density}>
            <Component values={values} />
          </Live>
        )
      }

      return (
        <div className={'themes'}>
          {THEMES.map((item) => (
            <div
              key={item.theme}
              aria-label={item.label}
              className={'theme'}
              data-gds-theme={item.theme}
              role={'group'}
            >
              <span className={'theme-name'}>
                {item.label}
              </span>
              <Live density={density}>
                <Component values={values} />
              </Live>
            </div>
          ))}
        </div>
      )
    }

    function renderGroup(title: string, isContent: boolean, action?: ReactNode): ReactElement {
      return (
        <div
          aria-label={title}
          className={'controls-group'}
          role={'group'}
        >
          <div className={'controls-head'}>
            {title}
            {action}
          </div>
          {controls.filter((control) => Boolean(control.isContent) === isContent).map((control) => {
            const isDisabled = control.isDisabled?.(values)

            return (
              <ControlRow
                key={control.name}
                disabled={isDisabled}
                name={control.name}
                options={'options' in control ? control.options : undefined}
                type={control.type}
                // A disabled switch has no effect, so it shows off. The stored value returns when it is enabled.
                value={control.type === 'switch' && isDisabled ? false : values[control.name]}
                onValueChange={(value) => setValues((current) => ({ ...current, [control.name]: value }))}
              />
            )
          })}
        </div>
      )
    }

    return (
      <div className={'box'}>
        <div className={isWide ? 'play play--wide' : 'play'}>
          {renderPreview()}
          <div
            className={'controls'}
            data-gds-density={'compact'}
          >
            {renderGroup('Props', false, (
              <Button
                disabled={!saved}
                size={'sm'}
                variant={'ghost'}
                onClick={() => setValues(initial)}
              >
                {'Reset'}
              </Button>
            ))}
            {controls.some((control) => control.isContent) && renderGroup('Content', true)}
          </div>
        </div>
        <div className={'code'}>
          <div
            className={'code-bar'}
            data-gds-density={'compact'}
          >
            <span>
              {'React'}
            </span>
            <div className={'code-actions'}>
              <CopyButton
                label={'Copy link'}
                text={location.href.split('#')[0] + hash}
              />
              <CopyButton
                icon={'content_copy'}
                label={'Copy'}
                text={source}
              />
            </div>
          </div>
          <Code
            code={source}
            copy={false}
          />
        </div>
      </div>
    )
  }

  function Preview(props: { query: string }): ReactElement {
    const {
      query
    } = props
    const values = useMemo(() => readValues(controls, initial, query), [query])

    return <Component values={values} />
  }

  return {
    Panel,
    Preview
  }
}
