const MAX_LINE = 80

/** An opening JSX tag, on one line when it fits. */
export function formatTag(name: string, props: string[], isSelfClosing = false): string {
  const line = `<${[name, ...props].join(' ')}${isSelfClosing ? ' />' : '>'}`

  if (line.length <= MAX_LINE) {
    return line
  }

  return `<${name}\n${props.map((prop) => `  ${prop}`).join('\n')}\n${isSelfClosing ? '/>' : '>'}`
}

/** Text between JSX tags, as a string literal only when JSX would read it differently. */
export function formatText(text: string): string {
  return /[{}<>&\n]|^\s|\s$/.test(text) ? `{${JSON.stringify(text)}}` : text
}

/** An element that holds only text, on one line when it fits. Every line starts with `indent`. */
export function formatTextElement(name: string, props: string[], text: string, indent = ''): string {
  const tag = formatTag(name, props)
  const content = formatText(text)
  const line = `${indent}${tag}${content}</${name}>`

  if (line.length <= MAX_LINE && !tag.includes('\n')) {
    return line
  }

  return `${tag}\n  ${content}\n</${name}>`.replace(/^/gm, indent)
}

/** A string prop, as a string literal only when the quoted form cannot hold it. */
export function formatAttribute(name: string, value: string): string {
  return /["&\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`
}
