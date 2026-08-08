import { rng } from './format'

/**
 * Generateur de visuels de substitution.
 *
 * Le prototype ne contient AUCUN media reel : chaque vignette est une
 * composition de degrades derivee d'une graine texte. Meme graine = meme image,
 * a chaque rendu et sur chaque machine (pas de mismatch d'hydratation).
 * A la bascule Supabase, `<MediaTile>` remplacera ce look par une URL signee.
 */

export interface MediaLayer {
  background: string
  mixBlendMode: 'screen' | 'overlay' | 'soft-light' | 'color-dodge'
  opacity: number
}

export interface MediaLook {
  base: string
  layers: MediaLayer[]
  /** Teinte dominante, reutilisee pour les halos et les bordures. */
  accent: string
}

/** Grain argentique — data-URI SVG, pose en overlay sur chaque media. */
export const GRAIN_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E\")"

export function mediaLook(seed: string): MediaLook {
  const r = rng(seed)

  // Dominante chaude (rose -> ambre), avec une derive occasionnelle vers le prune.
  const h0 = 322 + r() * 76
  const h1 = h0 + 24 + r() * 54
  const h2 = h0 - 54 - r() * 46
  const cool = r() > 0.72 // ~1 media sur 4 recoit un contrepoint froid
  const h3 = cool ? 194 + r() * 26 : h1 + 18

  const blob = (
    hue: number,
    sat: number,
    light: number,
    x: number,
    y: number,
    w: number,
    h: number,
    alpha: number,
  ) =>
    `radial-gradient(${w.toFixed(0)}% ${h.toFixed(0)}% at ${x.toFixed(0)}% ${y.toFixed(0)}%,` +
    ` hsl(${hue.toFixed(0)} ${sat}% ${light}% / ${alpha}) 0%, hsl(${hue.toFixed(0)} ${sat}% ${light}% / 0) 68%)`

  return {
    base: `linear-gradient(${(r() * 360).toFixed(0)}deg, hsl(${h2.toFixed(0)} 42% 9%), hsl(${h0.toFixed(0)} 34% 16%))`,
    accent: `hsl(${h0.toFixed(0)} 82% 62%)`,
    layers: [
      {
        background: blob(h0, 88, 60, 18 + r() * 34, 22 + r() * 26, 74 + r() * 30, 62 + r() * 28, 0.9),
        mixBlendMode: 'screen',
        opacity: 0.95,
      },
      {
        background: blob(h1, 84, 54, 58 + r() * 34, 62 + r() * 30, 66 + r() * 34, 58 + r() * 30, 0.82),
        mixBlendMode: 'screen',
        opacity: 0.85,
      },
      {
        background: blob(h3, cool ? 76 : 90, cool ? 46 : 66, 8 + r() * 84, 8 + r() * 84, 40 + r() * 26, 36 + r() * 24, 0.7),
        mixBlendMode: cool ? 'soft-light' : 'color-dodge',
        opacity: cool ? 0.9 : 0.55,
      },
      {
        // Voile de contraste : assombrit le bas pour que la legende reste lisible.
        background: 'linear-gradient(to top, rgba(6,5,8,.82) 0%, rgba(6,5,8,.15) 42%, rgba(6,5,8,0) 70%)',
        mixBlendMode: 'overlay',
        opacity: 1,
      },
    ],
  }
}

/** Variante compacte pour les avatars : deux blobs, plus saturee. */
export function avatarLook(seed: string): MediaLook {
  const look = mediaLook(seed + '::avatar')
  return { ...look, layers: look.layers.slice(0, 2) }
}
