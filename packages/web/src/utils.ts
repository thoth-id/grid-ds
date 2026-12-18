export function cx(...names: unknown[]): string {
  return names.filter(Boolean).join(' ')
}

export function omit<T extends object, K extends string>(
  source: T,
  keys: readonly K[]
): Omit<T, K> {
  const skipped = new Set<string>(keys)
  const result: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(source)) {
    if (!skipped.has(key)) {
      result[key] = value
    }
  }

  return result as Omit<T, K>
}

export function pad(value: number): string {
  const prefix = value < 10 ? '0' : ''

  return prefix + value
}

export function clamp(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function norm(value: unknown): string {
  return String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}
