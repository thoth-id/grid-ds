import { CodeBlock, Icon, SegmentedControl } from '@thoth-dev/grid-ds'
import { ApiRows, KeyTable, MouseTable } from './Api'
import { slugify } from './catalog'
import { Code, CopyButton } from './Code'
import { GPUI_API } from './gpuiApi'
import { Live } from './Live'
import type { Density, Language, PageDoc, Theme } from './page'
import { useState } from 'react'
import type { TocEntry } from './Toc'
import type { ReactElement } from 'react'

const LANGUAGE_KEY = 'grid-playground-language'

const LANGUAGES: { label: string, value: Language }[] = [
  { label: 'React', value: 'tsx' },
  { label: 'GPUI', value: 'rust' }
]

function toLanguage(value: string | null): Language {
  return value === 'rust' ? 'rust' : 'tsx'
}

export function getPageEntries(name: string, page: PageDoc): TocEntry[] {
  const examples = page.examples.map((example) => ({
    id: slugify(example.title),
    isSub: true,
    label: example.title
  }))

  return [
    ...page.playground ? [{ id: 'playground', label: 'Playground' }] : [],
    ...examples.length ? [{ id: 'examples', label: 'Examples' }, ...examples] : [],
    ...page.anatomy || GPUI_API[name]?.anatomy ? [{ id: 'anatomy', label: 'Anatomy' }] : [],
    ...page.api.length ? [{ id: 'api', label: 'API' }] : [],
    ...page.keyboard ? [{ id: 'keyboard', label: 'Keyboard' }] : [],
    ...page.mouse ? [{ id: 'mouse', label: 'Mouse' }] : [],
    { id: 'guidelines', label: 'Guidelines' }
  ]
}

function renderRules(title: string, icon: string, rules: string[]): ReactElement {
  return (
    <div>
      <div className={'rules-head'}>
        <Icon name={icon} />
        {title}
      </div>
      <ul>
        {rules.map((rule) => (
          <li key={rule}>
            {rule}
          </li>
        ))}
      </ul>
    </div>
  )
}

export interface FullPageProps {
  density: Density
  name: string
  page: PageDoc
  query: string
  theme: Theme
}

export function FullPage(props: FullPageProps): ReactElement {
  const {
    density,
    name,
    page,
    query,
    theme
  } = props
  const [language, setLanguage] = useState(() => toLanguage(localStorage.getItem(LANGUAGE_KEY)))
  const gpui = GPUI_API[name]
  const api = language === 'rust' && gpui ? gpui.api : page.api
  const apiLanguage = gpui ? language : 'tsx'
  const isGpuiAnatomy = Boolean(gpui?.anatomy) && (language === 'rust' || !page.anatomy)
  const anatomy = isGpuiAnatomy ? gpui?.anatomy : page.anatomy

  function onLanguageChange(value: string): void {
    localStorage.setItem(LANGUAGE_KEY, value)
    setLanguage(toLanguage(value))
  }

  function renderLanguages(label: string): ReactElement {
    return (
      <SegmentedControl
        label={label}
        items={LANGUAGES}
        value={language}
        onValueChange={onLanguageChange}
      />
    )
  }

  return (
    <>
      {page.playground && (
        <section
          aria-label={'Playground'}
          id={'playground'}
        >
          <page.playground.Panel
            density={density}
            name={name}
            query={query}
            theme={theme}
          />
        </section>
      )}
      {page.examples.length > 0 && (
        <section id={'examples'}>
          <h2>
            {'Examples'}
          </h2>
          {page.examples.map((example) => (
            <div
              key={example.title}
              className={'example'}
              id={slugify(example.title)}
            >
              <h3>
                {example.title}
              </h3>
              <p>
                {example.text}
              </p>
              <div className={'box'}>
                <Live
                  className={'stage'}
                  density={density}
                >
                  <example.component />
                </Live>
                <div className={'code'}>
                  <div
                    className={'code-bar code-bar--tabs'}
                    data-gds-density={'compact'}
                  >
                    {example.code.rust === undefined ? (
                      <span className={'code-package'}>
                        {'React'}
                      </span>
                    ) : renderLanguages(`Package of ${example.title}`)}
                    <CopyButton
                      icon={'content_copy'}
                      label={'Copy'}
                      text={example.code[language] ?? example.code.tsx}
                    />
                  </div>
                  <Code
                    code={example.code[language] ?? example.code.tsx}
                    copy={false}
                    language={example.code.rust === undefined ? 'tsx' : language}
                  />
                </div>
              </div>
            </div>
          ))}
        </section>
      )}
      {anatomy && (
        <section id={'anatomy'}>
          <div
            className={'section-head'}
            data-gds-density={'compact'}
          >
            <h2>
              {'Anatomy'}
            </h2>
            {page.anatomy && gpui?.anatomy && renderLanguages('Package of the anatomy')}
          </div>
          <CodeBlock
            code={anatomy}
            language={isGpuiAnatomy ? 'rust' : 'tsx'}
            title={isGpuiAnatomy ? 'GPUI' : 'React'}
          />
        </section>
      )}
      {page.api.length > 0 && (
        <section id={'api'}>
          <div
            className={'section-head'}
            data-gds-density={'compact'}
          >
            <h2>
              {'API'}
            </h2>
            {gpui && renderLanguages('Package of the API')}
          </div>
          {api.map((part) => (
            <div
              key={part.name}
              className={'part'}
            >
              <h3>
                {part.name}
              </h3>
              <ApiRows
                caption={`${part.name} ${apiLanguage === 'rust' ? 'methods' : 'props'}`}
                language={apiLanguage}
                rows={part.rows}
              />
              {part.note && (
                <p className={'muted note'}>
                  {part.note}
                </p>
              )}
            </div>
          ))}
        </section>
      )}
      {page.keyboard && (
        <section id={'keyboard'}>
          <h2>
            {'Keyboard'}
          </h2>
          <KeyTable rows={page.keyboard} />
        </section>
      )}
      {page.mouse && (
        <section id={'mouse'}>
          <h2>
            {'Mouse'}
          </h2>
          <MouseTable rows={page.mouse} />
        </section>
      )}
      <section id={'guidelines'}>
        <h2>
          {'Guidelines'}
        </h2>
        <div className={'rules'}>
          {renderRules('Do', 'check', page.dos)}
          {renderRules("Don't", 'close', page.donts)}
        </div>
      </section>
    </>
  )
}
