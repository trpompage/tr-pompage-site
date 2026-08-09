'use client'

import Link from 'next/link'
import { MediaTile } from '../media/MediaTile'
import { DecayRing } from '../ui/Countdown'
import { Icon } from '../ui/Icon'
import { useStore, type LiveDrop } from '@/lib/store'
import { short } from '@/lib/format'

/**
 * Rail horizontal des drops en ligne.
 * Meme grammaire que les stories : anneau plein = pas encore vu, anneau grise =
 * deja ouvert. Ici l'anneau se vide aussi au fil de la duree de vie.
 */
export function StoryRail({ drops, onOpen }: { drops: LiveDrop[]; onOpen: (index: number) => void }) {
  const store = useStore()

  return (
    <div className="no-bar -mx-4 overflow-x-auto px-4">
      <ul className="flex gap-4 pb-1">
        {store.persona === 'creator' && (
          <li>
            <Link href="/studio" className="grid w-[72px] justify-items-center gap-2">
              <span className="grid size-[72px] place-items-center rounded-full border-2 border-dashed border-white/25 text-bone/70">
                <Icon name="plus" size={24} />
              </span>
              <span className="label text-faint">Publier</span>
            </Link>
          </li>
        )}

        {drops.map((drop, i) => {
          const seen = store.seen.includes(drop.id)
          const visible = store.canView(drop)
          return (
            <li key={drop.id}>
              <button
                onClick={() => onOpen(i)}
                className="grid w-[72px] justify-items-center gap-2 transition-transform duration-150 active:scale-95"
              >
                <DecayRing freshness={drop.freshness} size={72} stroke={2.5} dim={seen}>
                  <MediaTile
                    seed={drop.seed}
                    src={drop.previewSrc}
                    kind={drop.kind}
                    showBadges={false}
                    locked={!visible}
                    lockBlur={9}
                    freshness={drop.freshness}
                    className={`size-[60px] rounded-full ${seen ? 'opacity-55' : ''}`}
                  />
                </DecayRing>
                <span
                  className={`label tabular-nums ${drop.freshness < 1 / 24 ? 'text-hot' : 'text-faint'}`}
                >
                  {short(drop.remaining)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
