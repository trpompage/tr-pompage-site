'use client'

import { PageHeader } from '@/components/shell/PageHeader'
import { MediaTile } from '@/components/media/MediaTile'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { euros, short } from '@/lib/format'

const ACCESS_LABEL = { public: 'Libre', subscribers: 'Abonnés', ppv: 'À l’unité' } as const

/**
 * File des drops programmes.
 * Preparer plusieurs jours d'avance est le seul moyen de tenir un rythme
 * quotidien sans y passer tous les soirs.
 */
export default function QueuePage() {
  const store = useStore()
  if (store.persona !== 'creator') return <CreatorOnly />

  const { scheduled, now } = store

  return (
    <>
      <PageHeader
        title="File d’attente"
        subtitle={scheduled.length ? `${scheduled.length} drop${scheduled.length > 1 ? 's' : ''} en attente` : 'Vide'}
        action={
          <ButtonLink href="/studio" size="sm" icon="plus">
            Ajouter
          </ButtonLink>
        }
      />

      <div className="px-4 pb-12 pt-4">
        {scheduled.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
              <Icon name="clock" size={26} />
            </div>
            <p className="title mt-6 text-[1.5rem]">Rien de programmé.</p>
            <p className="mt-2 max-w-[16rem] text-[0.9375rem] leading-relaxed text-muted">
              Préparez plusieurs drops d’avance : ils sortiront seuls, à l’heure choisie.
            </p>
            <div className="mt-6">
              <ButtonLink href="/studio" size="lg" icon="camera">
                Préparer un drop
              </ButtonLink>
            </div>
          </div>
        ) : (
          <ul className="grid gap-3">
            {scheduled.map((drop) => (
              <li key={drop.id} className="flex items-center gap-3.5 rounded-tile bg-ink-2 p-3.5">
                <MediaTile
                  seed={drop.seed}
                  src={drop.previewSrc}
                  kind={drop.kind}
                  showBadges={false}
                  className="size-16 shrink-0 rounded-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.9375rem] font-bold">{drop.caption}</p>
                  <p className="label mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-faint">
                    <span className="text-hot">dans {short(drop.publishedAt - now)}</span>
                    <span>{ACCESS_LABEL[drop.access]}</span>
                    {drop.access === 'ppv' && <span>{euros(drop.priceCents ?? 0, { decimals: false })}</span>}
                    <span>vit {drop.lifespanHours} h</span>
                  </p>
                </div>
                <button
                  onClick={() => store.cancelScheduled(drop.id)}
                  aria-label={`Annuler « ${drop.caption} »`}
                  className="grid size-10 shrink-0 place-items-center rounded-full text-faint active:bg-white/10"
                >
                  <Icon name="trash" size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 text-center text-[0.8125rem] leading-relaxed text-faint">
          Un drop programmé n’existe pour personne avant son heure. Il n’apparaît nulle part,
          et son compte à rebours de 24 h ne démarre qu’à la sortie.
        </p>
      </div>
    </>
  )
}

function CreatorOnly() {
  const { setPersona } = useStore()
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
          <Icon name="clock" size={26} />
        </div>
        <p className="title mt-6 text-[1.75rem]">File d’attente</p>
        <p className="mt-3 text-[0.9375rem] text-muted">Réservé au compte qui publie.</p>
        <div className="mt-7">
          <Button variant="outline" size="lg" onClick={() => setPersona('creator')}>
            Passer en mode créateur
          </Button>
        </div>
      </div>
    </div>
  )
}
