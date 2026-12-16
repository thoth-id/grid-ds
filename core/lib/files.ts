export function saveFile(data: string | Blob, filename?: string): void {
  const url = typeof data === 'string' ? data : URL.createObjectURL(data)
  const link = document.createElement('a')

  link.href = url
  link.download = filename || ''
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()

  if (typeof data !== 'string') {
    setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 1000)
  }
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) {
    return bytes + ' B'
  }

  if (bytes < 1048576) {
    return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB'
  }

  return (bytes / 1048576).toFixed(1) + ' MB'
}

export interface FileLike {
  name: string
  type?: string
}

export interface FileAccept {
  allows(file: FileLike): boolean
  attr: string | undefined
}

// The only place that reads `accept`: the native attribute and the check of a dropped file.
export function fileAccept(accept?: string[] | null): FileAccept {
  let rules: string[] = []

  if (Array.isArray(accept)) {
    rules = accept
      .map((rule) => String(rule).trim().toLowerCase())
      .filter((rule) => {
        const isWildcard = rule === '*' || rule === '*/*'

        return Boolean(rule) && !isWildcard
      })
  }

  function allows(file: FileLike): boolean {
    if (!rules.length) {
      return true
    }

    const name = file.name.toLowerCase()
    const type = (file.type || '').toLowerCase()

    return rules.some((rule) => {
      if (rule.charAt(0) === '.') {
        return name.slice(-rule.length) === rule
      }

      if (rule.slice(-2) === '/*') {
        return type.indexOf(rule.slice(0, -1)) === 0
      }

      return type === rule
    })
  }

  return {
    allows,
    attr: rules.length ? rules.join(',') : undefined
  }
}

export function fileSame(first: File, second: File): boolean {
  const isSameName = first.name === second.name
  const isSameSize = first.size === second.size
  const isSameDate = first.lastModified === second.lastModified

  return isSameName && isSameSize && isSameDate
}

export function fileList<T>(value: T | T[] | null | undefined): T[] {
  const isMissing = value === null || value === undefined

  if (isMissing) {
    return []
  }

  if (Array.isArray(value)) {
    return value
  }

  return [value]
}
