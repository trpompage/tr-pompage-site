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
import { compact, euros } from '@/lib/format'

export default function FeedPage() {
  const store = useStore()
  const [viewerAt, setViewerAt] = useState<number | null>(null)

  const { drops, creator, persona } = store
  const [headline, ...rest] = drops
  const lockedCount = drops.filter((d) => !store.canView(d)).length

  return (
    <>
      <header className="bar sticky top-0 z-20 border-b border-white/[0.08] px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
        <div className="flex items-center gap-3">
          <Avatar seed={creator.seed} size={42} ring={creator.online ? 'live' : null} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[1.0625rem] font-bold leading-tight">
              {creator.displayName}
              {creator.online && <span className="anim-live size-2 rounded-full bg-mint" />}
            </p>
            <p className="label mt-0.5 text-faint">{compact(creator.subscribers)} abonnés</p>
          </div>

          {persona === 'subscriber' && <Streak days={store.streak} />}
        </div>
      </header>

      <div className="px-4 pb-10 pt-4">
        {drops.length === 0 ? (
          <EmptyFeed />
        ) : (
          <>
            <StoryRail drops={drops} onOpen={setViewerAt} />

            {persona === 'creator' ? <CreatorStrip /> : <AccessCard locked={lockedCount} />}

            <div className="mt-7">
              <DropCard drop={headline} variant="hero" onOpen={() => setViewerAt(0)} />
            </div>

            {rest.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                {rest.map((drop, i) => (
                  <DropCard key={drop.id} drop={drop} onOpen={() => setViewerAt(i + 1)} />
                ))}
              </div>
            )}

            <p className="mt-10 text-center text-[0.8125rem] leading-relaxed text-faint">
              Rien n’est gardé. Passé son heure, un drop est supprimé —
              même {creator.displayName} ne peut plus le récupérer.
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

/**
 * Serie de jours consecutifs.
 * La flamme est ecrite en emoji, pas en icone : c'est exactement le signe que
 * le public associe deja a une serie, et aucun pictogramme dessine ne le
 * remplace sans creer un doute.
 */
function Streak({ days }: { days: number }) {
  return (
    <span
      className="flex items-center gap-1.5 rounded-full bg-ink-2 py-1.5 pl-2.5 pr-3.5 text-[1rem] font-extrabold"
      title={`${days} jours d’affilée`}
    >
      <span aria-hidden>🔥</span>
      {days}
      <span className="sr-only">jours d’affilée</span>
    </span>
  )
}

/**
 * Carte d'appel a l'action du feed. Elle dit une seule chose a la fois,
 * selon l'endroit exact ou la personne se trouve dans le parcours.
 */
function AccessCard({ locked }: { locked: number }) {
  const { access, persona, amountCents, pseudo } = useStore()

  if (persona === 'subscriber') {
    if (!locked) return null
    return (
      <Card>
        <p className="title text-[1.375rem]">
          {locked} drop{locked > 1 ? 's' : ''} à l’unité
        </p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          Hors abonnement. Appuyez dessus pour le débloquer — votre abonnement de{' '}
          {euros(amountCents)}/mois couvre tout le reste.
        </p>
      </Card>
    )
  }

  if (access === 'pending') {
    return (
      <Card>
        <p className="flex items-center gap-2 text-[0.9375rem] font-bold text-sun">
          <Icon name="clock" size={17} />
          Demande envoyée
        </p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          {pseudo ? `« ${pseudo} », votre` : 'Votre'} demande est dans la file. Vous recevrez une
          notification dès qu’elle est acceptée.
        </p>
      </Card>
    )
  }

  if (access === 'declined') {
    return (
      <Card>
        <p className="text-[0.9375rem] font-bold text-muted">Demande refusée</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          Vous pouvez en envoyer une nouvelle plus tard.
        </p>
      </Card>
    )
  }

  if (access === 'approved') {
    return (
      <Card>
        <p className="flex items-center gap-2 text-[0.9375rem] font-bold text-mint">
          <Icon name="check" size={17} />
          Vous êtes accepté
        </p>
        <p className="title mt-2 text-[1.5rem]">Choisissez votre montant.</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          À partir de 3 €. Vous payez ce que vous voulez, vous arrêtez quand vous voulez.
        </p>
        <div className="mt-4">
          <ButtonLink href="/rejoindre" full size="lg">
            Continuer
          </ButtonLink>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <p className="title text-[1.625rem]">Demandez l’accès.</p>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
        Je valide chaque personne à la main. Une fois acceptée, vous choisissez ce que vous payez.
      </p>
      <div className="mt-4">
        <ButtonLink href="/demander" full size="lg">
          Demander l’accès
        </ButtonLink>
      </div>
    </Card>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 rounded-tile bg-ink-2 p-5">{children}</div>
}

/** Raccourcis createur : les trois chiffres qui declenchent une action. */
function CreatorStrip() {
  const { drops, creator, requests } = useStore()
  const pending = requests.filter((r) => r.status === 'pending').length
  const views = drops.reduce((n, d) => n + d.views, 0)

  return (
    <div className="mt-6 grid grid-cols-3 gap-2.5">
      {[
        { label: 'Demandes', value: String(pending), href: '/demandes', hot: pending > 0 },
        { label: 'Vues du jour', value: compact(views), href: '/studio/stats', hot: false },
        { label: 'Abonnés', value: compact(creator.subscribers), href: '/studio/stats', hot: false },
      ].map((stat) => (
        <Link
          key={stat.label}
          href={stat.href}
          className={`rounded-2xl p-3.5 transition-transform active:scale-[0.98] ${
            stat.hot ? 'hot-bg text-white' : 'bg-ink-2'
          }`}
        >
          <p className="title text-[1.75rem]">{stat.value}</p>
          <p className={`label mt-1 ${stat.hot ? 'text-white/80' : 'text-faint'}`}>{stat.label}</p>
        </Link>
      ))}
    </div>
  )
}

function EmptyFeed() {
  const { persona, reset } = useStore()

  return (
    <div className="grid place-items-center px-6 py-20 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
        <Icon name="clock" size={26} />
      </div>
      <p className="title mt-6 text-[1.875rem]">Tout a disparu.</p>
      <p className="mt-3 max-w-[17rem] text-[0.9375rem] leading-relaxed text-muted">
        Les drops du jour ont atteint leur heure. Il n’en reste aucune copie — c’est le principe.
      </p>
      <div className="mt-7">
        {persona === 'creator' ? (
          <ButtonLink href="/studio" size="lg" icon="camera">
            Publier un drop
          </ButtonLink>
        ) : (
          <Button variant="outline" size="lg" onClick={reset}>
            Relancer la démo
          </Button>
        )}
      </div>
    </div>
  )
}
