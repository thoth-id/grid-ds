// QR Code model 2, byte mode, error correction M, versions 1 to 15.
const QR_MAX_VERSION = 15

// Per version: [ec codewords per block, blocks in group 1, data codewords each,
// blocks in group 2, data codewords each]
const QR_ERROR_CORRECTION_M: number[][] = [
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

interface QrCodewords {
  codewords: number[]
  version: number
}

function getQrUTF8Bytes(text: string): number[] {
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

function multiplyQrGF(first: number, second: number): number {
  let product = 0

  for (let i = 7; i >= 0; i--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11D)
    product ^= ((second >>> i) & 1) * first
  }

  return product
}

function getQrRSDivisor(degree: number): number[] {
  const divisor: number[] = []
  let root = 1

  for (let i = 0; i < degree; i++) {
    divisor.push(0)
  }

  divisor[degree - 1] = 1

  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      divisor[j] = multiplyQrGF(divisor[j], root)

      if (j + 1 < degree) {
        divisor[j] ^= divisor[j + 1]
      }
    }

    root = multiplyQrGF(root, 2)
  }

  return divisor
}

function getQrRSRemainder(data: number[], divisor: number[]): number[] {
  const remainder = divisor.map(() => 0)

  for (const byte of data) {
    const factor = byte ^ (remainder.shift() ?? 0)

    remainder.push(0)

    for (const [index, coefficient] of divisor.entries()) {
      remainder[index] ^= multiplyQrGF(coefficient, factor)
    }
  }

  return remainder
}

function getQrBit(value: number, index: number): number {
  return (value >>> index) & 1
}

function getQrDataCount(info: number[]): number {
  const [
    ,
    firstBlocks,
    firstSize,
    secondBlocks,
    secondSize
  ] = info

  return firstBlocks * firstSize + secondBlocks * secondSize
}

function getQrCodewords(bytes: number[]): QrCodewords {
  let version = 1
  let dataCount = 0
  let countBits = 8

  for (version = 1; version <= QR_MAX_VERSION; version++) {
    dataCount = getQrDataCount(QR_ERROR_CORRECTION_M[version])
    countBits = version < 10 ? 8 : 16

    if (4 + countBits + 8 * bytes.length <= dataCount * 8) {
      break
    }
  }

  if (version > QR_MAX_VERSION) {
    throw new Error('QrCode: the value is too long (' + bytes.length + ' bytes, the maximum is 412)')
  }

  const [
    ecCount,
    firstBlocks,
    firstSize,
    secondBlocks,
    secondSize
  ] = QR_ERROR_CORRECTION_M[version]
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

  for (let i = 0; i < firstBlocks + secondBlocks; i++) {
    const length = i < firstBlocks ? firstSize : secondSize

    blocks.push(data.slice(offset, offset + length))
    offset += length
  }

  const divisor = getQrRSDivisor(ecCount)
  const errorCorrections = blocks.map((block) => getQrRSRemainder(block, divisor))
  const longest = secondBlocks ? secondSize : firstSize
  const codewords: number[] = []

  for (let i = 0; i < longest; i++) {
    for (const block of blocks) {
      if (i < block.length) {
        codewords.push(block[i])
      }
    }
  }

  for (let i = 0; i < ecCount; i++) {
    for (const block of errorCorrections) {
      codewords.push(block[i])
    }
  }

  return {
    codewords,
    version
  }
}

function applyQrMask(modules: number[][], functionModules: boolean[][], size: number, mask: number): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (QR_MASKS[mask](x, y) && !functionModules[y][x]) {
        modules[y][x] ^= 1
      }
    }
  }
}

function getQrLinePenalty(
  size: number,
  getModule: (primary: number, secondary: number) => number
): number {
  let penalty = 0

  for (let primary = 0; primary < size; primary++) {
    const line: number[] = []
    let run = 1

    for (let secondary = 0; secondary < size; secondary++) {
      line.push(getModule(primary, secondary))

      const hasPrevious = secondary > 0
      const isSameAsPrevious = line[secondary] === line[secondary - 1]

      if (hasPrevious && isSameAsPrevious) {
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

    for (let start = 0; start + 11 <= size; start++) {
      const segment = text.slice(start, start + 11)
      const isForwardPattern = segment === '10111010000'
      const isBackwardPattern = segment === '00001011101'

      if (isForwardPattern || isBackwardPattern) {
        penalty += 40
      }
    }
  }

  return penalty
}

function getQrPenalty(modules: number[][], size: number): number {
  let penalty = getQrLinePenalty(size, (primary, secondary) => modules[primary][secondary])
  let dark = 0

  penalty += getQrLinePenalty(size, (primary, secondary) => modules[secondary][primary])

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      dark += modules[y][x]

      const hasNextColumn = x < size - 1
      const hasNextRow = y < size - 1

      if (hasNextColumn && hasNextRow) {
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
  const encoded = getQrCodewords(getQrUTF8Bytes(text))
  const {
    version
  } = encoded
  const size = version * 4 + 17
  const modules: number[][] = []
  const functionModules: boolean[][] = []

  for (let y = 0; y < size; y++) {
    modules.push([])
    functionModules.push([])

    for (let x = 0; x < size; x++) {
      modules[y].push(0)
      functionModules[y].push(false)
    }
  }

  function setFunction(x: number, y: number, isDark: boolean | number): void {
    modules[y][x] = isDark ? 1 : 0
    functionModules[y][x] = true
  }

  function setFormat(mask: number): void {
    let remainder = mask

    for (let i = 0; i < 10; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537)
    }

    const bits = ((mask << 10) | remainder) ^ 0x5412

    for (let i = 0; i <= 5; i++) {
      setFunction(8, i, getQrBit(bits, i))
    }

    setFunction(8, 7, getQrBit(bits, 6))
    setFunction(8, 8, getQrBit(bits, 7))
    setFunction(7, 8, getQrBit(bits, 8))

    for (let i = 9; i < 15; i++) {
      setFunction(14 - i, 8, getQrBit(bits, i))
    }

    for (let i = 0; i < 8; i++) {
      setFunction(size - 1 - i, 8, getQrBit(bits, i))
    }

    for (let i = 8; i < 15; i++) {
      setFunction(8, size - 15 + i, getQrBit(bits, i))
    }

    setFunction(8, size - 8, true)
  }

  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0)
    setFunction(i, 6, i % 2 === 0)
  }

  const finders = [
    [3, 3],
    [size - 4, 3],
    [3, size - 4]
  ]

  for (const center of finders) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy))
        const x = center[0] + dx
        const y = center[1] + dy
        const isAfterLeft = x >= 0
        const isBeforeRight = x < size
        const isAfterTop = y >= 0
        const isBeforeBottom = y < size
        const isInside = isAfterLeft && isBeforeRight && isAfterTop && isBeforeBottom
        const isRing = distance === 2 || distance === 4

        if (isInside) {
          setFunction(x, y, !isRing)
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
      const far = size - 11 + i % 3
      const near = Math.floor(i / 3)

      setFunction(far, near, getQrBit(versionBits, i))
      setFunction(near, far, getQrBit(versionBits, i))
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
        const isUpward = ((right + 1) & 2) === 0
        let y = vertical

        if (isUpward) {
          y = size - 1 - vertical
        }

        const isFree = !functionModules[y][x]
        const hasBits = bitIndex < encoded.codewords.length * 8

        if (isFree && hasBits) {
          modules[y][x] = getQrBit(encoded.codewords[bitIndex >>> 3], 7 - (bitIndex & 7))
          bitIndex++
        }
      }
    }
  }

  let best = 0
  let bestScore = Infinity

  for (let mask = 0; mask < 8; mask++) {
    applyQrMask(modules, functionModules, size, mask)
    setFormat(mask)

    const score = getQrPenalty(modules, size)

    if (score < bestScore) {
      best = mask
      bestScore = score
    }

    applyQrMask(modules, functionModules, size, mask)
  }

  applyQrMask(modules, functionModules, size, best)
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
