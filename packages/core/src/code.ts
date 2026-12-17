export interface CodeEdit {
  /** The caret or selection end after the edit */
  end: number
  /** The caret or selection start after the edit */
  start: number
  value: string
}

export interface CodeChange {
  /** End of the replaced range in the old text */
  end: number
  insert: string
  /** Start of the replaced range in the old text */
  start: number
}

function codeLineStart(value: string, pos: number): number {
  if (pos <= 0) {
    return 0
  }

  return value.lastIndexOf('\n', pos - 1) + 1
}

// The lines touched by a selection. A selection that ends at the start of a line leaves that line out.
function codeLinesOf(value: string, start: number, end: number): { from: number, to: number } {
  const from = codeLineStart(value, start)
  const last = end > start && value[end - 1] === '\n' ? end - 1 : end
  const lineEnd = value.indexOf('\n', last)

  return {
    from,
    to: lineEnd < 0 ? value.length : lineEnd
  }
}

export function codeLineCount(value: string): number {
  let count = 1

  for (let index = value.indexOf('\n'); index >= 0; index = value.indexOf('\n', index + 1)) {
    count++
  }

  return count
}

// Maps an offset of the old text to the new one, given how many characters each line gained or lost at its start.
function codeShift(starts: number[], deltas: number[], pos: number): number {
  let result = pos

  for (let index = 0; index < starts.length; index++) {
    if (starts[index] < pos) {
      result += Math.max(deltas[index], starts[index] - pos)
    }
  }

  return result
}

function codeMapLines(
  value: string,
  start: number,
  end: number,
  change: (line: string) => string
): CodeEdit {
  const range = codeLinesOf(value, start, end)
  const lines = value.slice(range.from, range.to).split('\n')
  const starts: number[] = []
  const deltas: number[] = []
  let offset = range.from

  const next = lines.map((line) => {
    const result = change(line)

    starts.push(offset)
    deltas.push(result.length - line.length)
    offset += line.length + 1

    return result
  })

  return {
    end: codeShift(starts, deltas, end),
    start: codeShift(starts, deltas, start),
    value: value.slice(0, range.from) + next.join('\n') + value.slice(range.to)
  }
}

/**
 * Tab: with a caret or a selection inside one line, replaces the selection with `size` spaces.
 * With a selection over several lines, indents each non-empty line.
 */
export function codeIndent(value: string, start: number, end: number, size: number): CodeEdit {
  const pad = ' '.repeat(size)
  const isBlock = value.slice(start, end).includes('\n')

  if (!isBlock) {
    return {
      end: start + size,
      start: start + size,
      value: value.slice(0, start) + pad + value.slice(end)
    }
  }

  return codeMapLines(value, start, end, (line) => {
    return line ? pad + line : line
  })
}

/** Shift+Tab: removes up to `size` spaces, or one tab, from the start of the line of the caret or of every selected line. */
export function codeOutdent(value: string, start: number, end: number, size: number): CodeEdit {
  const space = new RegExp('^ {1,' + size + '}|^\\t')

  return codeMapLines(value, start, end, (line) => {
    return line.replace(space, '')
  })
}

/** Enter: breaks the line and keeps the whitespace the line starts with, up to the caret. */
export function codeNewline(value: string, start: number, end: number): CodeEdit {
  const lineStart = codeLineStart(value, start)
  const lead = (/^[ \t]*/.exec(value.slice(lineStart, start)) ?? [''])[0]
  const insert = '\n' + lead

  return {
    end: start + insert.length,
    start: start + insert.length,
    value: value.slice(0, start) + insert + value.slice(end)
  }
}

/** The smallest replacement that turns `before` into `after`. */
export function codeDiff(before: string, after: string): CodeChange {
  const limit = Math.min(before.length, after.length)
  let head = 0

  while (head < limit && before[head] === after[head]) {
    head++
  }

  let tail = 0

  while (tail < limit - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) {
    tail++
  }

  return {
    end: before.length - tail,
    insert: after.slice(head, after.length - tail),
    start: head
  }
}
