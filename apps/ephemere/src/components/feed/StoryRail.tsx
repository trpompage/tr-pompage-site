'use client'

import Link from 'next/link'
import { MediaTile } from '../media/MediaTile'
import { DecayRing } from '../ui/Countdown'
import { Icon } from '../ui/Icon'
import { useStore, type LiveDrop } from '@/lib/store'
import { clock } from '@/lib/format'

/**
 * Rail horizontal des drops encore en ligne.
 * L'anneau autour de chaque vignette se vide au rythme de sa duree de vie.
 */
export function StoryRail({ drops, onOpen }: { drops: LiveDrop[]; onOpen: (index: number) => void }) {
  const store = useStore()

  return (
    <div className="no-bar -mx-4 overflow-x-auto px-4">
      <ul className="flex gap-3.5 pb-1">
        {store.persona === 'creator' && (
          <li>
            <Link href="/studio" className="grid w-[68px] justify-items-center gap-1.5">
              <span className="hairline grid size-[68px] place-items-center rounded-full bg-white/[0.04] text-bone/70 transition-colors hover:bg-white/[0.08]">
                <Icon name="plus" size={22} />
              </span>
              <span className="label truncate text-faint">Publier</span>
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
                className="grid w-[68px] justify-items-center gap-1.5 transition-transform duration-200 active:scale-95"
              >
                <DecayRing freshness={drop.freshness} size={68}>
                  <MediaTile
                    seed={drop.seed}
                    src={drop.previewSrc}
                    kind={drop.kind}
                    locked={!visible}
                    lockBlur={9}
                    freshness={drop.freshness}
                    className={`size-[58px] rounded-full ${seen ? 'opacity-55' : ''}`}
                  />
                </DecayRing>
                <span
                  className={`label tabular-nums ${drop.freshness < 1 / 24 ? 'text-ember' : 'text-faint'}`}
                >
                  {clock(drop.remaining)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
