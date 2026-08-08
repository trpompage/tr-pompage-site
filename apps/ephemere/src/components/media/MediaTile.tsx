import type { CSSProperties, ReactNode } from 'react'
import { GRAIN_URL, avatarLook, mediaLook } from '@/lib/media'
import type { MediaKind } from '@/lib/types'
import { Icon } from '../ui/Icon'
import { mmss } from '@/lib/format'

interface MediaTileProps {
  seed: string
  /** Image reelle (data-URL du studio). Remplace le visuel genere quand elle existe. */
  src?: string
  kind?: MediaKind
  durationSec?: number
  /** Media verrouille : flou lourd + voile, le contenu reste illisible. */
  locked?: boolean
  /**
   * Rayon du flou de verrouillage, en pixels. A dimensionner selon la vignette :
   * 30 px sur un plein ecran, 8-14 px sur une pastille, sinon elle vire au noir.
   */
  lockBlur?: number
  /** 1 = drop tout neuf, 0 = a l'instant de la purge. Desature en vieillissant. */
  freshness?: number
  /** Nombre de cliches si le drop est une serie. */
  pieces?: number
  /** Pastilles de format en haut a droite. A couper en plein ecran : elles
   *  passeraient sous la barre de progression du viewer. */
  showBadges?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

export function MediaTile({
  seed,
  src,
  kind = 'photo',
  durationSec,
  locked = false,
  lockBlur = 30,
  freshness = 1,
  pieces,
  showBadges = true,
  className = '',
  style,
  children,
}: MediaTileProps) {
  const look = mediaLook(seed)

  // Un drop en fin de vie perd sa couleur : la deperdition est lisible d'un coup d'oeil.
  const decay = `saturate(${(0.48 + 0.52 * freshness).toFixed(2)}) brightness(${(0.82 + 0.18 * freshness).toFixed(2)})`
  const filter = locked ? `blur(${lockBlur}px) saturate(1.35) brightness(0.72)` : decay

  return (
    <div className={`relative overflow-hidden bg-void-2 ${className}`} style={style}>
      {/* Pile de degrades — le "media". Floutee d'un bloc quand le drop est verrouille. */}
      <div
        className="absolute inset-0 transition-[filter] duration-500"
        style={{ filter, transform: locked ? 'scale(1.22)' : undefined }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- data-URL locale, next/image ne s'applique pas
          <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0" style={{ background: look.base }} />
            {look.layers.map((layer, i) => (
              <div
                key={i}
                className={i < 2 ? 'anim-breathe absolute inset-0' : 'absolute inset-0'}
                style={{
                  background: layer.background,
                  mixBlendMode: layer.mixBlendMode,
                  opacity: layer.opacity,
                  animationDelay: `${i * -4.5}s`,
                }}
              />
            ))}
          </>
        )}
      </div>

      {/* Grain argentique */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.17] mix-blend-overlay"
        style={{ backgroundImage: GRAIN_URL }}
      />

      {locked && (
        <div className="absolute inset-0 grid place-items-center bg-void/30">
          <div
            className="grid place-items-center rounded-full border border-white/15 bg-void/55 backdrop-blur-md"
            style={{ width: lockBlur < 16 ? 30 : 48, height: lockBlur < 16 ? 30 : 48 }}
          >
            <Icon name="lock" size={lockBlur < 16 ? 13 : 19} />
          </div>
        </div>
      )}

      {/* Pastilles de format, coin haut-droit */}
      {showBadges && !locked && (kind === 'video' || pieces) && (
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          {pieces ? (
            <span className="label flex items-center gap-1 rounded-full bg-void/65 px-2 py-1 backdrop-blur-md">
              <Icon name="layers" size={11} />
              {pieces}
            </span>
          ) : null}
          {kind === 'video' ? (
            <span className="label flex items-center gap-1 rounded-full bg-void/65 px-2 py-1 backdrop-blur-md">
              <Icon name="play" size={10} filled />
              {durationSec ? mmss(durationSec) : 'VIDÉO'}
            </span>
          ) : null}
        </div>
      )}

      {children}
    </div>
  )
}

/** Pastille d'avatar generative — meme moteur, deux blobs seulement. */
export function Avatar({
  seed,
  size = 44,
  ring,
  className = '',
}: {
  seed: string
  size?: number
  /** Anneau de presence : vert si en ligne, braise sinon. */
  ring?: 'live' | 'ember' | null
  className?: string
}) {
  const look = avatarLook(seed)
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      {ring && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            padding: 2,
            background:
              ring === 'live'
                ? 'linear-gradient(140deg,#3ce08c,#8ef0bf)'
                : 'linear-gradient(140deg,#ff3d6e,#ff8a3d)',
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
      )}
      <span
        className="relative overflow-hidden rounded-full"
        style={{ width: size - (ring ? 7 : 0), height: size - (ring ? 7 : 0) }}
      >
        <span className="absolute inset-0" style={{ background: look.base }} />
        {look.layers.map((l, i) => (
          <span
            key={i}
            className="absolute inset-0"
            style={{ background: l.background, mixBlendMode: l.mixBlendMode, opacity: l.opacity }}
          />
        ))}
      </span>
    </span>
  )
}
