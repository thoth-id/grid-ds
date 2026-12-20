//! QR Code model 2, byte mode, error correction level M, versions 1 to 15.

use std::fmt;

const MAX_VERSION: usize = 15;

/// Per version: error correction codewords per block, blocks in group 1, data codewords of each,
/// blocks in group 2, data codewords of each.
const ERROR_CORRECTION_M: [[usize; 5]; MAX_VERSION + 1] = [
    [0, 0, 0, 0, 0],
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
    [24, 5, 41, 5, 42],
];

const ALIGNMENT: [&[usize]; MAX_VERSION + 1] = [
    &[],
    &[],
    &[6, 18],
    &[6, 22],
    &[6, 26],
    &[6, 30],
    &[6, 34],
    &[6, 22, 38],
    &[6, 24, 42],
    &[6, 26, 46],
    &[6, 28, 50],
    &[6, 30, 54],
    &[6, 32, 58],
    &[6, 34, 62],
    &[6, 26, 46, 66],
    &[6, 26, 48, 70],
];

/// The most bytes a code holds, at version 15.
pub const MAX_BYTES: usize = 412;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum QrError {
    /// The value has more than [`MAX_BYTES`] bytes.
    TooLong(usize),
}

impl fmt::Display for QrError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::TooLong(bytes) => write!(
                f,
                "QrCode: the value is too long ({bytes} bytes, the maximum is {MAX_BYTES})"
            ),
        }
    }
}

impl std::error::Error for QrError {}

/// The dark modules of a code, without the quiet zone.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct QrMatrix {
    size: usize,
    modules: Vec<bool>,
}

impl QrMatrix {
    /// Modules per side.
    pub fn size(&self) -> usize {
        self.size
    }

    pub fn is_dark(&self, x: usize, y: usize) -> bool {
        self.modules[y * self.size + x]
    }

    /// The runs of dark modules along each row as `(x, y, length)`, for drawing one rectangle per
    /// run.
    pub fn runs(&self) -> Vec<(usize, usize, usize)> {
        let mut runs = Vec::new();

        for y in 0..self.size {
            let mut x = 0;

            while x < self.size {
                if !self.is_dark(x, y) {
                    x += 1;
                    continue;
                }

                let start = x;

                while x < self.size && self.is_dark(x, y) {
                    x += 1;
                }

                runs.push((start, y, x - start));
            }
        }

        runs
    }
}

fn multiply(first: u8, second: u8) -> u8 {
    let mut product: u16 = 0;

    for i in (0..8).rev() {
        product = (product << 1) ^ ((product >> 7) * 0x11D);
        product ^= u16::from((second >> i) & 1) * u16::from(first);
    }

    product as u8
}

fn divisor(degree: usize) -> Vec<u8> {
    let mut divisor = vec![0u8; degree];
    let mut root = 1u8;

    divisor[degree - 1] = 1;

    for _ in 0..degree {
        for j in 0..degree {
            divisor[j] = multiply(divisor[j], root);

            if j + 1 < degree {
                divisor[j] ^= divisor[j + 1];
            }
        }

        root = multiply(root, 2);
    }

    divisor
}

fn remainder(data: &[u8], divisor: &[u8]) -> Vec<u8> {
    let mut remainder = vec![0u8; divisor.len()];

    for &byte in data {
        let factor = byte ^ remainder.remove(0);

        remainder.push(0);

        for (slot, &coefficient) in remainder.iter_mut().zip(divisor) {
            *slot ^= multiply(coefficient, factor);
        }
    }

    remainder
}

fn bit(value: u32, index: usize) -> bool {
    (value >> index) & 1 == 1
}

fn put(bits: &mut Vec<bool>, value: u32, length: usize) {
    for i in (0..length).rev() {
        bits.push(bit(value, i));
    }
}

struct Codewords {
    codewords: Vec<u8>,
    version: usize,
}

fn codewords(bytes: &[u8]) -> Result<Codewords, QrError> {
    let fits = |version: usize| {
        let [_, first_blocks, first_size, second_blocks, second_size] = ERROR_CORRECTION_M[version];
        let count_bits = if version < 10 { 8 } else { 16 };

        4 + count_bits + 8 * bytes.len()
            <= (first_blocks * first_size + second_blocks * second_size) * 8
    };
    let version = (1..=MAX_VERSION)
        .find(|&version| fits(version))
        .ok_or(QrError::TooLong(bytes.len()))?;
    let [
        ec_count,
        first_blocks,
        first_size,
        second_blocks,
        second_size,
    ] = ERROR_CORRECTION_M[version];
    let data_count = first_blocks * first_size + second_blocks * second_size;
    let count_bits = if version < 10 { 8 } else { 16 };
    let mut bits: Vec<bool> = Vec::new();

    put(&mut bits, 4, 4);
    put(&mut bits, bytes.len() as u32, count_bits);

    for &byte in bytes {
        put(&mut bits, u32::from(byte), 8);
    }

    let terminator = 4.min(data_count * 8 - bits.len());

    put(&mut bits, 0, terminator);

    while bits.len() % 8 != 0 {
        bits.push(false);
    }

    let mut padding = 0xECu32;

    while bits.len() < data_count * 8 {
        put(&mut bits, padding, 8);
        padding ^= 0xEC ^ 0x11;
    }

    let data: Vec<u8> = bits
        .chunks(8)
        .map(|chunk| {
            chunk
                .iter()
                .fold(0u8, |value, &b| (value << 1) | u8::from(b))
        })
        .collect();
    let mut blocks: Vec<&[u8]> = Vec::new();
    let mut offset = 0;

    for i in 0..first_blocks + second_blocks {
        let length = if i < first_blocks {
            first_size
        } else {
            second_size
        };

        blocks.push(&data[offset..offset + length]);
        offset += length;
    }

    let divisor = divisor(ec_count);
    let corrections: Vec<Vec<u8>> = blocks
        .iter()
        .map(|block| remainder(block, &divisor))
        .collect();
    let longest = if second_blocks > 0 {
        second_size
    } else {
        first_size
    };
    let mut codewords = Vec::new();

    for i in 0..longest {
        for block in &blocks {
            if i < block.len() {
                codewords.push(block[i]);
            }
        }
    }

    for i in 0..ec_count {
        for correction in &corrections {
            codewords.push(correction[i]);
        }
    }

    Ok(Codewords { codewords, version })
}

fn is_masked(mask: usize, x: usize, y: usize) -> bool {
    match mask {
        0 => (x + y) % 2 == 0,
        1 => y % 2 == 0,
        2 => x % 3 == 0,
        3 => (x + y) % 3 == 0,
        4 => (x / 3 + y / 2) % 2 == 0,
        5 => x * y % 2 + x * y % 3 == 0,
        6 => (x * y % 2 + x * y % 3) % 2 == 0,
        _ => ((x + y) % 2 + x * y % 3) % 2 == 0,
    }
}

struct Grid {
    size: usize,
    modules: Vec<bool>,
    is_function: Vec<bool>,
}

impl Grid {
    fn set_function(&mut self, x: usize, y: usize, dark: bool) {
        self.modules[y * self.size + x] = dark;
        self.is_function[y * self.size + x] = true;
    }

    fn set_format(&mut self, mask: usize) {
        let size = self.size;
        let mut rest = mask as u32;

        for _ in 0..10 {
            rest = (rest << 1) ^ ((rest >> 9) * 0x537);
        }

        let bits = (((mask as u32) << 10) | rest) ^ 0x5412;

        for i in 0..=5 {
            self.set_function(8, i, bit(bits, i));
        }

        self.set_function(8, 7, bit(bits, 6));
        self.set_function(8, 8, bit(bits, 7));
        self.set_function(7, 8, bit(bits, 8));

        for i in 9..15 {
            self.set_function(14 - i, 8, bit(bits, i));
        }

        for i in 0..8 {
            self.set_function(size - 1 - i, 8, bit(bits, i));
        }

        for i in 8..15 {
            self.set_function(8, size - 15 + i, bit(bits, i));
        }

        self.set_function(8, size - 8, true);
    }

    fn apply_mask(&mut self, mask: usize) {
        for y in 0..self.size {
            for x in 0..self.size {
                let index = y * self.size + x;

                if is_masked(mask, x, y) && !self.is_function[index] {
                    self.modules[index] = !self.modules[index];
                }
            }
        }
    }

    fn at(&self, x: usize, y: usize) -> bool {
        self.modules[y * self.size + x]
    }

    fn line_penalty(&self, get: impl Fn(usize, usize) -> bool) -> u32 {
        let size = self.size;
        let mut penalty = 0;

        for primary in 0..size {
            let line: Vec<bool> = (0..size).map(|secondary| get(primary, secondary)).collect();
            let mut run = 1;

            for secondary in 1..size {
                if line[secondary] == line[secondary - 1] {
                    run += 1;

                    if run == 5 {
                        penalty += 3;
                    } else if run > 5 {
                        penalty += 1;
                    }
                } else {
                    run = 1;
                }
            }

            const FORWARD: [bool; 11] = [
                true, false, true, true, true, false, true, false, false, false, false,
            ];
            const BACKWARD: [bool; 11] = [
                false, false, false, false, true, false, true, true, true, false, true,
            ];

            for window in line.windows(11) {
                if window == FORWARD || window == BACKWARD {
                    penalty += 40;
                }
            }
        }

        penalty
    }

    fn penalty(&self) -> i64 {
        let size = self.size;
        let mut penalty = i64::from(self.line_penalty(|row, column| self.at(column, row)));
        let mut dark = 0i64;

        penalty += i64::from(self.line_penalty(|column, row| self.at(column, row)));

        for y in 0..size {
            for x in 0..size {
                dark += i64::from(self.at(x, y));

                if x < size - 1 && y < size - 1 {
                    let here = self.at(x, y);

                    if here == self.at(x + 1, y)
                        && here == self.at(x, y + 1)
                        && here == self.at(x + 1, y + 1)
                    {
                        penalty += 3;
                    }
                }
            }
        }

        let total = (size * size) as i64;
        let off_balance = (dark * 20 - total * 10).abs();

        penalty + ((off_balance + total - 1) / total - 1) * 10
    }
}

/// The code of `text`, in the smallest version that holds its UTF-8 bytes, with the mask of the
/// lowest penalty.
pub fn matrix(text: &str) -> Result<QrMatrix, QrError> {
    let encoded = codewords(text.as_bytes())?;
    let version = encoded.version;
    let size = version * 4 + 17;
    let mut grid = Grid {
        size,
        modules: vec![false; size * size],
        is_function: vec![false; size * size],
    };

    for i in 0..size {
        grid.set_function(6, i, i % 2 == 0);
        grid.set_function(i, 6, i % 2 == 0);
    }

    for (cx, cy) in [(3, 3), (size - 4, 3), (3, size - 4)] {
        for dy in -4i32..=4 {
            for dx in -4i32..=4 {
                let distance = dx.abs().max(dy.abs());
                let x = cx as i32 + dx;
                let y = cy as i32 + dy;

                if (0..size as i32).contains(&x) && (0..size as i32).contains(&y) {
                    grid.set_function(x as usize, y as usize, distance != 2 && distance != 4);
                }
            }
        }
    }

    let positions = ALIGNMENT[version];
    let last = positions.len().saturating_sub(1);

    for i in 0..positions.len() {
        for j in 0..positions.len() {
            let is_corner = (i == 0 && j == 0) || (i == 0 && j == last) || (i == last && j == 0);

            if is_corner {
                continue;
            }

            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let x = (positions[i] as i32 + dx) as usize;
                    let y = (positions[j] as i32 + dy) as usize;

                    grid.set_function(x, y, dx.abs().max(dy.abs()) != 1);
                }
            }
        }
    }

    grid.set_format(0);

    if version >= 7 {
        let mut rest = version as u32;

        for _ in 0..12 {
            rest = (rest << 1) ^ ((rest >> 11) * 0x1F25);
        }

        let version_bits = ((version as u32) << 12) | rest;

        for i in 0..18 {
            let far = size - 11 + i % 3;
            let near = i / 3;

            grid.set_function(far, near, bit(version_bits, i));
            grid.set_function(near, far, bit(version_bits, i));
        }
    }

    let mut bit_index = 0;
    let mut right = size as i32 - 1;

    while right >= 1 {
        if right == 6 {
            right = 5;
        }

        for vertical in 0..size {
            for j in 0..2 {
                let x = (right - j) as usize;
                let is_upward = ((right + 1) & 2) == 0;
                let y = if is_upward {
                    size - 1 - vertical
                } else {
                    vertical
                };
                let index = y * size + x;

                if !grid.is_function[index] && bit_index < encoded.codewords.len() * 8 {
                    let byte = u32::from(encoded.codewords[bit_index >> 3]);

                    grid.modules[index] = bit(byte, 7 - (bit_index & 7));
                    bit_index += 1;
                }
            }
        }

        right -= 2;
    }

    let mut best = 0;
    let mut best_score = i64::MAX;

    for mask in 0..8 {
        grid.apply_mask(mask);
        grid.set_format(mask);

        let score = grid.penalty();

        if score < best_score {
            best = mask;
            best_score = score;
        }

        grid.apply_mask(mask);
    }

    grid.apply_mask(best);
    grid.set_format(best);

    Ok(QrMatrix {
        size,
        modules: grid.modules,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rows(matrix: &QrMatrix) -> Vec<String> {
        (0..matrix.size())
            .map(|y| {
                (0..matrix.size())
                    .map(|x| if matrix.is_dark(x, y) { '1' } else { '0' })
                    .collect()
            })
            .collect()
    }

    fn fingerprint(matrix: &QrMatrix) -> u64 {
        let mut hash: u64 = 0xcbf29ce484222325;

        for y in 0..matrix.size() {
            for x in 0..matrix.size() {
                hash ^= u64::from(matrix.is_dark(x, y));
                hash = hash.wrapping_mul(0x100000001b3);
            }
        }

        hash
    }

    #[test]
    fn matches_the_typescript_matrix() {
        let expected = [
            "111111100110001111111",
            "100000101100001000001",
            "101110100101101011101",
            "101110100011001011101",
            "101110101100101011101",
            "100000100000101000001",
            "111111101010101111111",
            "000000000011100000000",
            "101010100101000010010",
            "001011000010001000011",
            "010100101110100011111",
            "110010000000001000010",
            "011010110010101010000",
            "000000001111010100111",
            "111111100011011100111",
            "100000100011110110000",
            "101110101011011100011",
            "101110100100001100110",
            "101110101110100010101",
            "100000100100001010010",
            "111111101110101100011",
        ];

        assert_eq!(rows(&matrix("hello").unwrap()), expected);
    }

    #[test]
    fn matches_the_typescript_matrix_in_every_size() {
        let cases: [(String, usize, u64); 6] = [
            ("x".repeat(14), 1, 0xf686dfb6229c27cf),
            ("y".repeat(42), 3, 0xfd7b099e3e37125f),
            ("é".repeat(100), 10, 0x5968fc7bd9a1de0b),
            ("q".repeat(300), 13, 0x46ccaa9c31219f23),
            ("w".repeat(412), 15, 0x89d2a608940aecda),
            ("Olá, açaí! ✓ 日本語".to_owned(), 3, 0x52f54ade7f484749),
        ];

        for (text, version, hash) in cases {
            let matrix = matrix(&text).unwrap();

            assert_eq!(matrix.size(), version * 4 + 17, "{text}");
            assert_eq!(fingerprint(&matrix), hash, "{text}");
        }
    }

    #[test]
    fn rejects_a_value_longer_than_412_bytes() {
        assert_eq!(matrix(&"w".repeat(413)), Err(QrError::TooLong(413)));
        assert_eq!(
            QrError::TooLong(413).to_string(),
            "QrCode: the value is too long (413 bytes, the maximum is 412)"
        );
    }

    #[test]
    fn runs_cover_the_dark_modules() {
        let matrix = matrix("hello").unwrap();
        let dark: usize = matrix.runs().iter().map(|&(_, _, length)| length).sum();
        let counted = (0..21)
            .flat_map(|y| (0..21).map(move |x| (x, y)))
            .filter(|&(x, y)| matrix.is_dark(x, y))
            .count();

        assert_eq!(dark, counted);
        assert_eq!(matrix.runs()[0], (0, 0, 7));
    }
}
