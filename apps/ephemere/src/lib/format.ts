export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

/** Hash deterministe (FNV-1a 32 bits) — meme graine, meme visuel, a chaque rendu. */
export function hash(seed: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Generateur pseudo-aleatoire reproductible derive d'une graine texte. */
export function rng(seed: string): () => number {
  let s = hash(seed) || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}

/** 12 450 -> "124,50 €". Le prototype ne manipule que des centimes entiers. */
export function euros(cents: number, opts: { decimals?: boolean } = {}): string {
  const decimals = opts.decimals ?? cents % 100 !== 0
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(cents / 100)
}

/** 12 450 -> "12,4 k". Compacte les compteurs d'audience. */
export function compact(n: number): string {
  return new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

/**
 * Duree restante, format court : "23 h", "45 min", "12 s".
 * C'est la lecture par defaut — un chronometre au dixieme de seconde n'apporte
 * rien tant qu'il reste des heures, et transforme l'ecran en tableau de bord.
 */
export function short(ms: number): string {
  if (ms <= 0) return 'fini'
  if (ms >= HOUR) return `${Math.floor(ms / HOUR)} h`
  if (ms >= MINUTE) return `${Math.floor(ms / MINUTE)} min`
  return `${Math.max(1, Math.floor(ms / 1000))} s`
}

/** Duree restante -> "06:42:11" (ou "42:11" sous l'heure). Reserve a la derniere heure. */
export function clock(ms: number): string {
  if (ms <= 0) return '00:00'
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (v: number) => String(v).padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

/** Anciennete -> "à l'instant" / "12 min" / "3 h". */
export function ago(ms: number): string {
  if (ms < MINUTE) return "à l'instant"
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min`
  if (ms < DAY) return `${Math.floor(ms / HOUR)} h`
  return `${Math.floor(ms / DAY)} j`
}

/** Duree video -> "0:48". */
export function mmss(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
