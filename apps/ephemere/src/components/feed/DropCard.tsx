'use client'

import { MediaTile } from '../media/MediaTile'
import { Icon } from '../ui/Icon'
import { Countdown } from '../ui/Countdown'
import { useStore, type LiveDrop } from '@/lib/store'
import { euros, mmss } from '@/lib/format'

/** Etiquette d'acces. Un seul mot, pose en haut a gauche. */
function AccessChip({ drop, visible }: { drop: LiveDrop; visible: boolean }) {
  if (visible) return null

  if (drop.access === 'ppv') {
    return (
      <span className="label flex items-center gap-1 rounded-full bg-sun px-2.5 py-1 font-bold text-ink">
        {euros(drop.priceCents ?? 0, { decimals: false })}
      </span>
    )
  }
  return (
    <span className="label flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-bone">
      <Icon name="lock" size={11} />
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
      className={`relative block w-full overflow-hidden rounded-tile text-left transition-transform duration-150 active:scale-[0.98] ${
        hero ? 'aspect-[4/5]' : 'aspect-[3/4]'
      }`}
    >
      <MediaTile
        seed={drop.seed}
        src={drop.previewSrc}
        kind={drop.kind}
        durationSec={drop.durationSec}
        pieces={drop.pieces}
        // Le format est repris en bas de carte : en haut a droite il passerait
        // sous le compte a rebours.
        showBadges={false}
        locked={!visible}
        lockBlur={hero ? 30 : 18}
        freshness={drop.freshness}
        className="absolute inset-0 h-full w-full"
      />

      <div className="absolute left-3 top-3 flex items-center gap-1.5">
        <AccessChip drop={drop} visible={visible} />
        {!seen && visible && (
          <span className="hot-bg size-2.5 rounded-full ring-2 ring-ink/40" title="Pas encore vu" />
        )}
      </div>

      {/* Le temps restant est la seule donnee affichee : c'est la seule qui decide
          si on ouvre maintenant ou jamais. */}
      <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1">
        <Countdown to={drop.expiresAt} />
      </span>

      <div className={`absolute inset-x-0 bottom-0 ${hero ? 'p-4' : 'p-3'}`}>
        {(drop.kind === 'video' || drop.pieces) && (
          <span className="label mb-1.5 flex items-center gap-1.5 text-bone/70">
            <Icon name={drop.kind === 'video' ? 'play' : 'layers'} size={12} filled={drop.kind === 'video'} />
            {drop.kind === 'video' ? mmss(drop.durationSec ?? 0) : `${drop.pieces} photos`}
          </span>
        )}
        <p
          className={`font-semibold leading-snug ${
            hero ? 'text-[1.0625rem]' : 'line-clamp-2 text-[0.8125rem]'
          }`}
        >
          {drop.caption}
        </p>
      </div>
    </button>
  )
}
