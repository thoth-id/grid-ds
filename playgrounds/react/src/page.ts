import type { ComponentType } from 'react'

export type Density =
  | 'comfortable'
  | 'compact'
  | 'default'

export type Language =
  | 'rust'
  | 'tsx'

export type Theme =
  | 'dark'
  | 'light'

export interface PlaygroundProps {
  density: Density
  name: string
  query: string
  theme: Theme
}

export interface PagePlayground {
  Panel: ComponentType<PlaygroundProps>
  /** The live component alone, with the values of a query string. It runs inside the frame. */
  Preview: ComponentType<{ query: string }>
}

export interface Example {
  /**
   * The text of the two files in playgrounds/examples/. The .tsx one exports `component`. A component that is only in
   * React has no .rs file.
   */
  code: { rust?: string, tsx: string }
  component: ComponentType
  text: string
  title: string
}

export interface ApiRow<Name extends string = string> {
  def?: string
  name: Name
  required?: boolean
  text: string
  types: string[]
}

export interface ApiPart {
  name: string
  note?: string
  rows: ApiRow[]
}

/** The part of a page that the two packages do not share. */
export interface PackageApi {
  anatomy?: string
  api: ApiPart[]
}

/**
 * Keys that do the same thing, each on its own: `Up`, `Down`, `Left`, `Right`, `Esc`, `PageUp`. Keys pressed
 * together are one entry, such as `Shift+Tab`. What Shift changes is a row of its own, not a note in the text.
 */
export interface KeyRow {
  keys: string[]
  text: string
}

/** A gesture that a person would not guess: not a plain click, and not a hover. */
export interface MouseRow {
  gesture: string[]
  /** The part of the component that takes the gesture, when it is not the whole of it. */
  target?: string
  text: string
}

export interface PageDoc extends PackageApi {
  donts: string[]
  dos: string[]
  examples: Example[]
  instead: {
    name: string
    text: string
  }[]
  keyboard?: KeyRow[]
  mouse?: MouseRow[]
  playground?: PagePlayground
  summary: string
}

/** The type argument is the props interface of the part, so a row that names no prop of it does not compile. */
export function apiPart<Props>(name: string, rows: ApiRow<Extract<keyof Props, string>>[], note?: string): ApiPart {
  return {
    name,
    note,
    rows
  }
}

export function getDensityAttribute(density: Density): Density | undefined {
  return density === 'default' ? undefined : density
}
