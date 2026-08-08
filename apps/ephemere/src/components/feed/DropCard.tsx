'use client'

import { MediaTile } from '../media/MediaTile'
import { Icon } from '../ui/Icon'
import { Countdown } from '../ui/Countdown'
import { useStore, type LiveDrop } from '@/lib/store'
import { compact, euros } from '@/lib/format'

/** Bandeau de statut d'acces, pose en haut a gauche de la vignette. */
function AccessChip({ drop, visible }: { drop: LiveDrop; visible: boolean }) {
  if (visible && drop.access === 'public') {
    return (
      <span className="label rounded-full bg-void/65 px-2 py-1 text-bone/70 backdrop-blur-md">Libre</span>
    )
  }
  if (visible) return null
  if (drop.access === 'ppv') {
    return (
      <span className="label flex items-center gap-1 rounded-full bg-gold px-2 py-1 text-void">
        <Icon name="bolt" size={10} />
        {euros(drop.priceCents ?? 0)}
      </span>
    )
  }
  return (
    <span className="label flex items-center gap-1 rounded-full bg-void/70 px-2 py-1 text-bone/80 backdrop-blur-md">
      <Icon name="lock" size={10} />
      Abonnés
    </span>
  )
}

export function DropCard({
  drop,
  onOpen,
  variant = 'grid',
}: {
  drop: LiveDrop
  onOpen: () => void
  variant?: 'hero' | 'grid'
}) {
  const store = useStore()
  const visible = store.canView(drop)
  const seen = store.seen.includes(drop.id)
  const hero = variant === 'hero'

  return (
    <button
      onClick={onOpen}
      data-drop={drop.id}
      className={`group relative block w-full overflow-hidden rounded-tile text-left transition-transform duration-300 active:scale-[0.985] ${
        hero ? 'aspect-[4/5]' : 'aspect-[3/4]'
      }`}
    >
      <MediaTile
        seed={drop.seed}
        src={drop.previewSrc}
        kind={drop.kind}
        durationSec={drop.durationSec}
        pieces={drop.pieces}
        locked={!visible}
        lockBlur={hero ? 30 : 18}
        freshness={drop.freshness}
        className="absolute inset-0 h-full w-full"
      />

      {/* Liseré de vie : s'efface a mesure que le drop vieillit */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left"
        style={{
          transform: `scaleX(${drop.freshness})`,
          background: 'linear-gradient(90deg,var(--color-ember),var(--color-ember-2))',
          transition: 'transform 1s linear',
        }}
      />

      <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
        <AccessChip drop={drop} visible={visible} />
        {!seen && visible && (
          <span className="ember-bg size-1.5 rounded-full" title="Pas encore vu" />
        )}
      </div>

      <div className={`absolute inset-x-0 bottom-0 ${hero ? 'p-4' : 'p-2.5'}`}>
        <p
          className={`font-medium leading-snug ${hero ? 'text-[0.9375rem]' : 'line-clamp-2 text-[0.75rem]'}`}
        >
          {drop.caption}
        </p>
        <div className={`mt-2 flex items-center gap-2.5 ${hero ? '' : 'gap-2'}`}>
          <Countdown to={drop.expiresAt} />
          {hero && (
            <>
              <span className="text-bone/20">·</span>
              <span className="label flex items-center gap-1 text-bone/50">
                <Icon name="eye" size={11} />
                {compact(drop.views)}
              </span>
            </>
          )}
        </div>
      </div>
    </button>
  )
}
