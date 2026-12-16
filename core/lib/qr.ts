// QR Code model 2, byte mode, error correction M, versions 1 to 15.
// Per version: [ec codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
const QR_M: number[][] = [
  [],
  [10, 1, 16, 0, 0],
  [16, 1, 28, 0, 0],
  [26, 1, 44, 0, 0],
  [18, 2, 32, 0, 0],
  [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0],
  [18, 4, 31, 0, 0],
  [22, 2, 38, 2, 39],
  [22, 3, 36, 2, 37],
  [26, 4, 43, 1, 44],
  [30, 1, 50, 4, 51],
  [22, 6, 36, 2, 37],
  [22, 8, 37, 1, 38],
  [24, 4, 40, 5, 41],
  [24, 5, 41, 5, 42]
]

const QR_ALIGN: number[][] = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70]
]

const QR_MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => x * y % 2 + x * y % 3 === 0,
  (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
  (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
]

function qrUtf8(text: string): number[] {
  const encoded = encodeURIComponent(text)
  const bytes: number[] = []

  for (let i = 0; i < encoded.length; i++) {
    if (encoded.charAt(i) === '%') {
      bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16))
      i += 2
    } else {
      bytes.push(encoded.charCodeAt(i))
    }
  }

  return bytes
}

function qrGfMul(x: number, y: number): number {
  let product = 0

  for (let i = 7; i >= 0; i--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11D)
    product ^= ((y >>> i) & 1) * x
  }

  return product
}

function qrRsDivisor(degree: number): number[] {
  const divisor: number[] = []
  let root = 1

  for (let i = 0; i < degree; i++) {
    divisor.push(0)
  }

  divisor[degree - 1] = 1

  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      divisor[j] = qrGfMul(divisor[j], root)

      if (j + 1 < degree) {
        divisor[j] ^= divisor[j + 1]
      }
    }

    root = qrGfMul(root, 2)
  }

  return divisor
}

function qrRsRemainder(data: number[], divisor: number[]): number[] {
  const remainder = divisor.map(() => 0)

  for (const byte of data) {
    const factor = byte ^ (remainder.shift() ?? 0)

    remainder.push(0)

    divisor.forEach((coefficient, i) => {
      remainder[i] ^= qrGfMul(coefficient, factor)
    })
  }

  return remainder
}

function qrBit(value: number, index: number): number {
  return (value >>> index) & 1
}

function qrCodewords(bytes: number[]): { version: number; codewords: number[] } {
  let version = 1
  let info = QR_M[1]
  let dataCount = 0
  let countBits = 8

  for (version = 1; version <= 15; version++) {
    info = QR_M[version]
    dataCount = info[1] * info[2] + info[3] * info[4]
    countBits = version < 10 ? 8 : 16

    if (4 + countBits + 8 * bytes.length <= dataCount * 8) {
      break
    }
  }

  if (version > 15) {
    throw new Error('QrCode: the value is too long (' + bytes.length + ' bytes, the maximum is 412)')
  }

  const bits: number[] = []

  function put(value: number, length: number): void {
    for (let i = length - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1)
    }
  }

  put(4, 4)
  put(bytes.length, countBits)

  for (const byte of bytes) {
    put(byte, 8)
  }

  put(0, Math.min(4, dataCount * 8 - bits.length))

  while (bits.length % 8) {
    bits.push(0)
  }

  for (let padding = 0xEC; bits.length < dataCount * 8; padding ^= 0xEC ^ 0x11) {
    put(padding, 8)
  }

  const data: number[] = []

  for (let i = 0; i < bits.length; i += 8) {
    let value = 0

    for (let j = 0; j < 8; j++) {
      value = (value << 1) | bits[i + j]
    }

    data.push(value)
  }

  const blocks: number[][] = []
  let offset = 0

  for (let i = 0; i < info[1] + info[3]; i++) {
    const length = i < info[1] ? info[2] : info[4]

    blocks.push(data.slice(offset, offset + length))
    offset += length
  }

  const divisor = qrRsDivisor(info[0])
  const ecc = blocks.map((block) => qrRsRemainder(block, divisor))
  const longest = info[3] ? info[4] : info[2]
  const codewords: number[] = []

  for (let i = 0; i < longest; i++) {
    for (const block of blocks) {
      if (i < block.length) {
        codewords.push(block[i])
      }
    }
  }

  for (let i = 0; i < info[0]; i++) {
    for (const block of ecc) {
      codewords.push(block[i])
    }
  }

  return {
    codewords,
    version
  }
}

function applyQrMask(modules: number[][], isFunction: boolean[][], size: number, mask: number): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (QR_MASKS[mask](x, y) && !isFunction[y][x]) {
        modules[y][x] ^= 1
      }
    }
  }
}

function getQrLinePenalty(size: number, get: (a: number, c: number) => number): number {
  let penalty = 0

  for (let a = 0; a < size; a++) {
    const line: number[] = []
    let run = 1

    for (let c = 0; c < size; c++) {
      line.push(get(a, c))

      if (c > 0 && line[c] === line[c - 1]) {
        run++

        if (run === 5) {
          penalty += 3
        } else if (run > 5) {
          penalty++
        }
      } else {
        run = 1
      }
    }

    const text = line.join('')

    for (let c = 0; c + 11 <= size; c++) {
      const window = text.slice(c, c + 11)

      if (window === '10111010000' || window === '00001011101') {
        penalty += 40
      }
    }
  }

  return penalty
}

function getQrPenalty(modules: number[][], size: number): number {
  let penalty = getQrLinePenalty(size, (a, c) => modules[a][c])
  let dark = 0

  penalty += getQrLinePenalty(size, (a, c) => modules[c][a])

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      dark += modules[y][x]

      if (x < size - 1 && y < size - 1) {
        const isRight = modules[y][x] === modules[y][x + 1]
        const isBelow = modules[y][x] === modules[y + 1][x]
        const isDiagonal = modules[y][x] === modules[y + 1][x + 1]

        if (isRight && isBelow && isDiagonal) {
          penalty += 3
        }
      }
    }
  }

  const total = size * size

  return penalty + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
}

export function qrMatrix(text: string): number[][] {
  const encoded = qrCodewords(qrUtf8(text))
  const version = encoded.version
  const size = version * 4 + 17
  const modules: number[][] = []
  const isFunction: boolean[][] = []

  for (let y = 0; y < size; y++) {
    modules.push([])
    isFunction.push([])

    for (let x = 0; x < size; x++) {
      modules[y].push(0)
      isFunction[y].push(false)
    }
  }

  function setFunction(x: number, y: number, isDark: boolean | number): void {
    modules[y][x] = isDark ? 1 : 0
    isFunction[y][x] = true
  }

  function setFormat(mask: number): void {
    let remainder = mask

    for (let i = 0; i < 10; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537)
    }

    const bits = ((mask << 10) | remainder) ^ 0x5412

    for (let i = 0; i <= 5; i++) {
      setFunction(8, i, qrBit(bits, i))
    }

    setFunction(8, 7, qrBit(bits, 6))
    setFunction(8, 8, qrBit(bits, 7))
    setFunction(7, 8, qrBit(bits, 8))

    for (let i = 9; i < 15; i++) {
      setFunction(14 - i, 8, qrBit(bits, i))
    }

    for (let i = 0; i < 8; i++) {
      setFunction(size - 1 - i, 8, qrBit(bits, i))
    }

    for (let i = 8; i < 15; i++) {
      setFunction(8, size - 15 + i, qrBit(bits, i))
    }

    setFunction(8, size - 8, true)
  }

  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0)
    setFunction(i, 6, i % 2 === 0)
  }

  const finders = [[3, 3], [size - 4, 3], [3, size - 4]]

  for (const center of finders) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy))
        const x = center[0] + dx
        const y = center[1] + dy
        const isInside = x >= 0 && x < size && y >= 0 && y < size

        if (isInside) {
          setFunction(x, y, distance !== 2 && distance !== 4)
        }
      }
    }
  }

  const positions = QR_ALIGN[version]
  const last = positions.length - 1

  for (let i = 0; i <= last; i++) {
    for (let j = 0; j <= last; j++) {
      const isTopLeft = i === 0 && j === 0
      const isTopRight = i === 0 && j === last
      const isBottomLeft = i === last && j === 0

      if (!isTopLeft && !isTopRight && !isBottomLeft) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            setFunction(positions[i] + dx, positions[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
          }
        }
      }
    }
  }

  setFormat(0)

  if (version >= 7) {
    let remainder = version

    for (let i = 0; i < 12; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1F25)
    }

    const versionBits = (version << 12) | remainder

    for (let i = 0; i < 18; i++) {
      const a = size - 11 + i % 3
      const b = Math.floor(i / 3)

      setFunction(a, b, qrBit(versionBits, i))
      setFunction(b, a, qrBit(versionBits, i))
    }
  }

  let bitIndex = 0

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5
    }

    for (let vertical = 0; vertical < size; vertical++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const y = ((right + 1) & 2) === 0 ? size - 1 - vertical : vertical

        if (!isFunction[y][x] && bitIndex < encoded.codewords.length * 8) {
          modules[y][x] = qrBit(encoded.codewords[bitIndex >>> 3], 7 - (bitIndex & 7))
          bitIndex++
        }
      }
    }
  }

  let best = 0
  let bestScore = Infinity

  for (let mask = 0; mask < 8; mask++) {
    applyQrMask(modules, isFunction, size, mask)
    setFormat(mask)

    const score = getQrPenalty(modules, size)

    if (score < bestScore) {
      best = mask
      bestScore = score
    }

    applyQrMask(modules, isFunction, size, mask)
  }

  applyQrMask(modules, isFunction, size, best)
  setFormat(best)

  return modules
}

export function qrPath(modules: number[][], quiet: number): string {
  let path = ''

  for (let y = 0; y < modules.length; y++) {
    for (let x = 0; x < modules.length; x++) {
      if (modules[y][x]) {
        const start = x

        while (x + 1 < modules.length && modules[y][x + 1]) {
          x++
        }

        const length = x - start + 1

        path += 'M' + (start + quiet) + ' ' + (y + quiet) + 'h' + length + 'v1h-' + length + 'z'
      }
    }
  }

  return path
}
