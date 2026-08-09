'use client'

import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { MINUTE, ago } from '@/lib/format'
import type { AccessRequest } from '@/lib/types'

const SOURCE_LABEL: Record<AccessRequest['from'], string> = {
  snapchat: 'Snapchat',
  lien: 'Lien partagé',
  instagram: 'Instagram',
  'bouche-à-oreille': 'Bouche-à-oreille',
}

/**
 * File des demandes d'acces.
 * Deux boutons, rien d'autre : la decision se prend au pouce, en série.
 */
export default function RequestsPage() {
  const store = useStore()
  if (store.persona !== 'creator') return <CreatorOnly />

  const pending = store.requests.filter((r) => r.status === 'pending')
  const answered = store.requests.filter((r) => r.status !== 'pending')

  return (
    <>
      <PageHeader
        title="Demandes"
        subtitle={pending.length ? `${pending.length} en attente` : 'À jour'}
        back={false}
      />

      <div className="px-4 pb-12 pt-4">
        {pending.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
              <Icon name="check" size={26} />
            </div>
            <p className="title mt-6 text-[1.5rem]">Tout est traité.</p>
            <p className="mt-2 text-[0.9375rem] text-muted">Aucune demande en attente.</p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {pending.map((request) => (
              <Row key={request.id} request={request} />
            ))}
          </ul>
        )}

        {answered.length > 0 && (
          <section className="mt-8">
            <p className="label text-faint">Traitées</p>
            <ul className="mt-3 grid gap-1.5">
              {answered.map((request) => (
                <li
                  key={request.id}
                  className="flex items-center gap-3 rounded-2xl bg-ink-2 px-4 py-3"
                >
                  <Avatar seed={request.pseudo} size={32} />
                  <span className="min-w-0 flex-1 truncate text-[0.875rem] font-semibold">
                    {request.pseudo}
                  </span>
                  <span
                    className={`label ${request.status === 'approved' ? 'text-mint' : 'text-faint'}`}
                  >
                    {request.status === 'approved' ? 'Accepté' : 'Refusé'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-8 text-center text-[0.8125rem] leading-relaxed text-faint">
          Valider à la main reste la façon la plus simple d’écarter les comptes douteux
          avant qu’ils n’entrent.
        </p>
      </div>
    </>
  )
}

function Row({ request }: { request: AccessRequest }) {
  const { answerRequest, now } = useStore()

  return (
    <li className="anim-rise rounded-tile bg-ink-2 p-4">
      <div className="flex items-center gap-3">
        <Avatar seed={request.pseudo} size={46} ring={request.mine ? 'hot' : null} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1rem] font-bold leading-tight">{request.pseudo}</p>
          <p className="label mt-1 text-faint">
            {SOURCE_LABEL[request.from]} · {ago(request.ageMinutes * MINUTE + (now % 1000))}
          </p>
        </div>
        {request.mine && <span className="label rounded-full bg-hot px-2.5 py-1 text-white">Vous</span>}
      </div>

      {request.note && (
        <p className="mt-3 rounded-2xl bg-white/[0.05] px-4 py-3 text-[0.875rem] leading-relaxed text-muted">
          {request.note}
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => answerRequest(request.id, false)}>
          Refuser
        </Button>
        <Button icon="check" onClick={() => answerRequest(request.id, true)}>
          Accepter
        </Button>
      </div>
    </li>
  )
}

function CreatorOnly() {
  const { setPersona } = useStore()
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
          <Icon name="users" size={26} />
        </div>
        <p className="title mt-6 text-[1.75rem]">Demandes d’accès</p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          Réservé au compte qui publie.
        </p>
        <div className="mt-7">
          <Button variant="outline" size="lg" onClick={() => setPersona('creator')}>
            Passer en mode créateur
          </Button>
        </div>
      </div>
    </div>
  )
}
