'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Avatar } from '@/components/media/MediaTile'
import { DropCard } from '@/components/feed/DropCard'
import { StoryRail } from '@/components/feed/StoryRail'
import { StoryViewer } from '@/components/story/StoryViewer'
import { Icon } from '@/components/ui/Icon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useStore } from '@/lib/store'
import { clock, compact, euros } from '@/lib/format'

export default function FeedPage() {
  const store = useStore()
  const [viewerAt, setViewerAt] = useState<number | null>(null)

  const { drops, creator, persona } = store
  const [headline, ...rest] = drops
  const nextPurge = drops.length ? Math.min(...drops.map((d) => d.remaining)) : 0
  const lockedCount = drops.filter((d) => !store.canView(d)).length

  return (
    <>
      {/* Barre supérieure */}
      <header className="glass sticky top-0 z-20 border-b border-white/[0.06] px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
        <div className="flex items-center gap-3">
          <Avatar seed={creator.seed} size={38} ring={creator.online ? 'live' : null} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[0.9375rem] font-semibold leading-tight">
              {creator.displayName}
              {creator.online && <span className="anim-live size-1.5 rounded-full bg-live" />}
            </p>
            <p className="label mt-0.5 text-faint">{compact(creator.subscribers)} abonnés</p>
          </div>

          {drops.length > 0 && (
            <div className="text-right">
              <p className="label text-faint">Prochaine purge</p>
              <p className="label mt-0.5 tabular-nums text-ember">{clock(nextPurge)}</p>
            </div>
          )}
        </div>
      </header>

      <div className="px-4 pb-10 pt-4">
        {drops.length === 0 ? (
          <EmptyFeed />
        ) : (
          <>
            <StoryRail drops={drops} onOpen={setViewerAt} />

            {persona !== 'creator' && lockedCount > 0 && <JoinBanner locked={lockedCount} />}
            {persona === 'creator' && <CreatorStrip />}

            <section className="mt-7">
              <SectionTitle
                label="Le drop du jour"
                aside={`${drops.length} en ligne`}
              />
              <div className="mt-3">
                <DropCard drop={headline} variant="hero" onOpen={() => setViewerAt(0)} />
              </div>
            </section>

            {rest.length > 0 && (
              <section className="mt-8">
                <SectionTitle label="Encore en ligne" aside="s’effacent bientôt" />
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {rest.map((drop, i) => (
                    <DropCard key={drop.id} drop={drop} onOpen={() => setViewerAt(i + 1)} />
                  ))}
                </div>
              </section>
            )}

            <p className="mt-10 text-center text-[0.75rem] leading-relaxed text-faint">
              Aucun drop n’est archivé. Passé son échéance, il est supprimé des serveurs
              et n’est plus récupérable — y compris par {creator.displayName}.
            </p>
          </>
        )}
      </div>

      {viewerAt !== null && (
        <StoryViewer drops={drops} startIndex={viewerAt} onClose={() => setViewerAt(null)} />
      )}
    </>
  )
}

function SectionTitle({ label, aside }: { label: string; aside?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="label text-bone/80">{label}</h2>
      {aside && <span className="label text-faint">{aside}</span>}
    </div>
  )
}

/**
 * Appel a l'action du feed. Deux discours distincts :
 * le visiteur doit s'abonner, l'abonne n'a plus que des drops a l'unite a debloquer.
 */
function JoinBanner({ locked }: { locked: number }) {
  const { amountCents, persona } = useStore()
  const subscriber = persona === 'subscriber'
  const plural = locked > 1 ? 's' : ''

  return (
    <div className="relative mt-6 overflow-hidden rounded-tile p-5">
      <div aria-hidden className="ember-bg absolute inset-0 opacity-[0.16]" />
      <div
        aria-hidden
        className="anim-breathe absolute -right-16 -top-16 size-52"
        style={{ background: 'radial-gradient(closest-side, rgba(255,61,110,.5), transparent 70%)' }}
      />
      <div className="hairline absolute inset-0 rounded-tile" />

      <div className="relative">
        <p className="label text-gold">
          {locked} drop{plural} verrouillé{plural}
        </p>

        {subscriber ? (
          <>
            <p className="mt-2 font-display text-[1.5rem] leading-tight">Hors abonnement.</p>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
              Ce{plural ? 's' : 't'} drop{plural} se débloque{plural ? 'nt' : ''} à l’unité, depuis
              la vignette. Votre abonnement de {euros(amountCents)}/mois couvre tout le reste.
            </p>
            <div className="mt-4">
              <ButtonLink href="/rejoindre" size="sm" variant="outline">
                Gérer mon abonnement
              </ButtonLink>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 font-display text-[1.5rem] leading-tight">Vous fixez le prix.</p>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
              À partir de 3&nbsp;€ par mois&nbsp;: tous les drops du jour, les messages privés,
              sans engagement.
            </p>
            <div className="mt-4">
              <ButtonLink href="/rejoindre" size="md" iconRight="arrow">
                Rejoindre
              </ButtonLink>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** Raccourcis createur affiches a la place de la banniere d'abonnement. */
function CreatorStrip() {
  const { drops, creator } = useStore()
  const views = drops.reduce((n, d) => n + d.views, 0)

  return (
    <div className="mt-6 grid grid-cols-3 gap-2.5">
      {[
        { label: 'En ligne', value: String(drops.length), href: '/studio/stats' },
        { label: 'Vues 24 h', value: compact(views), href: '/studio/stats' },
        { label: 'Abonnés', value: compact(creator.subscribers), href: '/studio/stats' },
      ].map((stat) => (
        <Link
          key={stat.label}
          href={stat.href}
          className="hairline rounded-2xl bg-white/[0.03] p-3 transition-colors hover:bg-white/[0.06]"
        >
          <p className="font-display text-[1.5rem] leading-none">{stat.value}</p>
          <p className="label mt-1.5 text-faint">{stat.label}</p>
        </Link>
      ))}
    </div>
  )
}

/** Etat vide — c'est le comportement nominal une fois tous les drops purges. */
function EmptyFeed() {
  const { persona, reset } = useStore()

  return (
    <div className="grid place-items-center px-6 py-20 text-center">
      <div className="grid size-14 place-items-center rounded-full border border-white/10 text-faint">
        <Icon name="clock" size={22} />
      </div>
      <p className="mt-6 font-display text-[1.75rem] leading-tight">Tout a disparu.</p>
      <p className="mt-3 max-w-[16rem] text-[0.875rem] leading-relaxed text-muted">
        Les drops du jour ont atteint leur échéance. Il n’existe plus de copie —
        c’est le principe.
      </p>
      <div className="mt-7 flex gap-2.5">
        {persona === 'creator' ? (
          <ButtonLink href="/studio" icon="camera">
            Publier un drop
          </ButtonLink>
        ) : (
          <Button variant="outline" icon="trash" onClick={reset}>
            Relancer la démo
          </Button>
        )}
      </div>
    </div>
  )
}
