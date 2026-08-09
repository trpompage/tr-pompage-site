/**
 * Encodeur QR minimal — mode octet, correction M, versions 1 à 6.
 *
 * Ecrit a la main plutot qu'importe : la page autonome ne peut charger aucune
 * ressource externe, et une bibliotheque de QR pese plus que tout le reste de
 * l'app. Les versions 1 a 6 portent jusqu'a 108 octets, largement de quoi
 * couvrir un lien d'invitation — et elles s'arretent juste avant la version 7,
 * qui imposerait en plus les blocs d'information de version.
 *
 * Verifie par decodage reel : `node scripts/qr-check.mjs`.
 */

/* --- Corps de Galois GF(256), polynome primitif 0x11D --- */

const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)

for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x
  LOG[x] = i
  x <<= 1
  if (x & 0x100) x ^= 0x11d
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]

const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0)

function polyMul(a: number[], b: number[]): number[] {
  const out = new Array<number>(a.length + b.length - 1).fill(0)
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) out[i + j] ^= mul(a[i], b[j])
  }
  return out
}

/** Polynome generateur de degre `degree` : produit des (x + α^i). */
function generator(degree: number): number[] {
  let poly = [1]
  for (let i = 0; i < degree; i++) poly = polyMul(poly, [1, EXP[i]])
  return poly
}

/** Codewords de correction d'erreur pour un bloc de donnees. */
function errorCodewords(data: number[], count: number): number[] {
  const gen = generator(count)
  const rest = new Array<number>(count).fill(0)
  for (const byte of data) {
    const factor = byte ^ rest[0]
    rest.shift()
    rest.push(0)
    for (let i = 0; i < count; i++) rest[i] ^= mul(gen[i + 1], factor)
  }
  return rest
}

/* --- Tables de capacite, niveau de correction M --- */

interface VersionSpec {
  /** Octets de donnees utilisables au total. */
  data: number
  /** Nombre de blocs (tous de meme taille aux versions 1 a 6). */
  blocks: number
  /** Codewords de correction par bloc. */
  ecPerBlock: number
  /** Bits de remplissage en fin de trame. */
  remainder: number
  /** Coordonnee du motif d'alignement, absente en version 1. */
  align?: number
}

const VERSIONS: Record<number, VersionSpec> = {
  1: { data: 16, blocks: 1, ecPerBlock: 10, remainder: 0 },
  2: { data: 28, blocks: 1, ecPerBlock: 16, remainder: 7, align: 18 },
  3: { data: 44, blocks: 1, ecPerBlock: 26, remainder: 7, align: 22 },
  4: { data: 64, blocks: 2, ecPerBlock: 18, remainder: 7, align: 26 },
  5: { data: 86, blocks: 2, ecPerBlock: 24, remainder: 7, align: 30 },
  6: { data: 108, blocks: 4, ecPerBlock: 16, remainder: 7, align: 34 },
}

const MASKS: ((row: number, col: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
]

/** Information de format : niveau M (0b00) + masque, protege par un BCH(15,5). */
function formatInfo(mask: number): number {
  const data = (0b00 << 3) | mask
  let rest = data
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
  return (((data << 10) | rest) ^ 0x5412) & 0x7fff
}

type Grid = boolean[][]

const empty = (size: number): Grid =>
  Array.from({ length: size }, () => new Array<boolean>(size).fill(false))

/** Motifs fixes et zones reservees. Retourne la carte des cases non disponibles. */
function layout(matrix: Grid, size: number, spec: VersionSpec): Grid {
  const locked = empty(size)

  const set = (r: number, c: number, on: boolean) => {
    matrix[r][c] = on
    locked[r][c] = true
  }

  // Motifs de reperage aux trois angles, avec leur separateur.
  for (const [top, left] of [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ]) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r
        const cc = left + c
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue
        const edge = r === 0 || r === 6 || c === 0 || c === 6
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6
        set(rr, cc, inside && (edge || core))
      }
    }
  }

  // Motif d'alignement — un seul jusqu'a la version 6, oppose au premier reperage.
  if (spec.align !== undefined) {
    const center = spec.align
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const ring = Math.max(Math.abs(r), Math.abs(c))
        set(center + r, center + c, ring !== 1)
      }
    }
  }

  // Motifs de synchronisation.
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }

  // Case toujours noire, puis reservation des deux copies du format.
  set(size - 8, 8, true)
  for (let i = 0; i <= 8; i++) {
    if (!locked[8][i]) set(8, i, false)
    if (!locked[i][8]) set(i, 8, false)
  }
  for (let i = 0; i < 8; i++) {
    if (!locked[size - 1 - i][8]) set(size - 1 - i, 8, false)
    if (!locked[8][size - 1 - i]) set(8, size - 1 - i, false)
  }

  return locked
}

/** Remplissage en zigzag, deux colonnes a la fois, depuis le coin bas-droit. */
function placeData(matrix: Grid, locked: Grid, size: number, bits: number[]) {
  let index = 0
  let row = size - 1
  let dir = -1

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col-- // la colonne de synchronisation ne porte pas de donnees
    for (;;) {
      for (let offset = 0; offset < 2; offset++) {
        const cc = col - offset
        if (!locked[row][cc]) {
          matrix[row][cc] = index < bits.length ? bits[index] === 1 : false
          index++
        }
      }
      row += dir
      if (row < 0 || row >= size) {
        row -= dir
        dir = -dir
        break
      }
    }
  }
}

/** Score de penalite du standard : plus il est bas, mieux le code se lit. */
function penalty(matrix: Grid, size: number): number {
  let score = 0

  const runScore = (line: boolean[]) => {
    let total = 0
    let run = 1
    for (let i = 1; i < size; i++) {
      if (line[i] === line[i - 1]) {
        run++
      } else {
        if (run >= 5) total += 3 + (run - 5)
        run = 1
      }
    }
    if (run >= 5) total += 3 + (run - 5)
    return total
  }

  for (let i = 0; i < size; i++) {
    score += runScore(matrix[i])
    score += runScore(matrix.map((r) => r[i]))
  }

  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = matrix[r][c]
      if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) score += 3
    }
  }

  const FINDER = [true, false, true, true, true, false, true]
  const hasFinder = (line: boolean[], at: number) => {
    for (let i = 0; i < 7; i++) if (line[at + i] !== FINDER[i]) return false
    const before = line.slice(Math.max(0, at - 4), at)
    const after = line.slice(at + 7, at + 11)
    return (
      (before.length === 4 && before.every((v) => !v)) || (after.length === 4 && after.every((v) => !v))
    )
  }

  for (let i = 0; i < size; i++) {
    const row = matrix[i]
    const col = matrix.map((r) => r[i])
    for (let j = 0; j + 7 <= size; j++) {
      if (hasFinder(row, j)) score += 40
      if (hasFinder(col, j)) score += 40
    }
  }

  const dark = matrix.flat().filter(Boolean).length
  const ratio = (dark * 100) / (size * size)
  score += Math.floor(Math.abs(ratio - 50) / 5) * 10

  return score
}

/**
 * Encode un texte en matrice booleenne (true = module noir).
 * Leve une erreur au-dela de 108 octets — la version 7 n'est pas gerée.
 */
export function encodeQR(text: string, forceMask?: number): Grid {
  const bytes = Array.from(new TextEncoder().encode(text))

  const version = Number(
    Object.keys(VERSIONS).find((v) => VERSIONS[Number(v)].data * 8 >= 12 + bytes.length * 8),
  )
  if (!version) throw new Error(`QR : ${bytes.length} octets, maximum 108`)

  const spec = VERSIONS[version]
  const size = 17 + 4 * version

  // Trame binaire : indicateur de mode, longueur, donnees, terminaison.
  const bits: number[] = []
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1)
  }

  push(0b0100, 4)
  push(bytes.length, 8)
  for (const byte of bytes) push(byte, 8)

  const capacity = spec.data * 8
  for (let i = 0; i < 4 && bits.length < capacity; i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)

  const codewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    codewords.push(bits.slice(i, i + 8).reduce((acc, bit) => (acc << 1) | bit, 0))
  }
  // Remplissage alterne impose par le standard.
  for (let i = 0; codewords.length < spec.data; i++) codewords.push(i % 2 === 0 ? 0xec : 0x11)

  // Decoupage en blocs, correction d'erreur, puis entrelacement.
  const perBlock = spec.data / spec.blocks
  const dataBlocks: number[][] = []
  const ecBlocks: number[][] = []
  for (let b = 0; b < spec.blocks; b++) {
    const block = codewords.slice(b * perBlock, (b + 1) * perBlock)
    dataBlocks.push(block)
    ecBlocks.push(errorCodewords(block, spec.ecPerBlock))
  }

  const stream: number[] = []
  for (let i = 0; i < perBlock; i++) for (const block of dataBlocks) stream.push(block[i])
  for (let i = 0; i < spec.ecPerBlock; i++) for (const block of ecBlocks) stream.push(block[i])

  const finalBits: number[] = []
  for (const byte of stream) for (let i = 7; i >= 0; i--) finalBits.push((byte >> i) & 1)
  for (let i = 0; i < spec.remainder; i++) finalBits.push(0)

  // Huit masques candidats, on garde celui qui se lit le mieux.
  let best: Grid | null = null
  let bestScore = Infinity

  const candidates = forceMask === undefined ? [0, 1, 2, 3, 4, 5, 6, 7] : [forceMask]

  for (const mask of candidates) {
    const matrix = empty(size)
    const locked = layout(matrix, size, spec)
    placeData(matrix, locked, size, finalBits)

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!locked[r][c] && MASKS[mask](r, c)) matrix[r][c] = !matrix[r][c]
      }
    }

    // Information de format, en deux exemplaires.
    // L'orientation compte : les bits de poids faible descendent la colonne 8
    // pour la premiere copie, et longent la ligne 8 vers la droite pour la seconde.
    const format = formatInfo(mask)
    const bit = (i: number) => ((format >> i) & 1) === 1

    for (let i = 0; i <= 5; i++) matrix[i][8] = bit(i)
    matrix[7][8] = bit(6)
    matrix[8][8] = bit(7)
    matrix[8][7] = bit(8)
    for (let i = 9; i <= 14; i++) matrix[8][14 - i] = bit(i)

    for (let i = 0; i <= 7; i++) matrix[8][size - 1 - i] = bit(i)
    for (let i = 8; i <= 14; i++) matrix[size - 15 + i][8] = bit(i)
    matrix[size - 8][8] = true

    const score = penalty(matrix, size)
    if (score < bestScore) {
      bestScore = score
      best = matrix
    }
  }

  return best!
}
