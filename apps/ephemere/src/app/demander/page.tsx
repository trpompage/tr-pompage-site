'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { compact } from '@/lib/format'

/**
 * Demande d'acces.
 *
 * Un seul champ obligatoire. Le public vise a l'habitude d'« ajouter » quelqu'un
 * en un geste : toute question supplementaire fait abandonner.
 */
export default function RequestPage() {
  const store = useStore()
  const [pseudo, setPseudo] = useState(store.pseudo)
  const [note, setNote] = useState('')

  if (store.access === 'pending') return <Sent pseudo={store.pseudo} />

  return (
    <>
      <PageHeader title="Demander l’accès" />

      <div className="px-5 pb-12 pt-6">
        <div className="flex items-center gap-3.5">
          <Avatar seed={store.creator.seed} size={54} ring="hot" />
          <div>
            <p className="text-[1.0625rem] font-bold leading-tight">{store.creator.displayName}</p>
            <p className="label mt-1 text-faint">{compact(store.creator.subscribers)} abonnés</p>
          </div>
        </div>

        <h2 className="title mt-7 text-[1.75rem]">Comment on vous appelle&nbsp;?</h2>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          Un pseudo suffit. Pas de vrai nom, pas d’e-mail, pas de numéro.
        </p>

        <input
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
          maxLength={24}
          autoComplete="off"
          placeholder="votre pseudo"
          aria-label="Votre pseudo"
          className="mt-5 h-14 w-full rounded-2xl bg-ink-2 px-5 text-[1.0625rem] font-semibold outline-none placeholder:font-normal placeholder:text-faint focus:bg-ink-3"
        />

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={160}
          placeholder="Un mot pour vous présenter (facultatif)"
          aria-label="Message de présentation"
          className="mt-3 w-full resize-none rounded-2xl bg-ink-2 p-4 text-[0.9375rem] leading-snug outline-none placeholder:text-faint focus:bg-ink-3"
        />

        <ul className="mt-6 grid gap-3">
          {[
            'Vous ne payez rien tant que la demande n’est pas acceptée.',
            'Aucune capture de votre part n’est visible par les autres.',
            'Vous pouvez partir à tout moment, sans justification.',
          ].map((line) => (
            <li key={line} className="flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-muted">
              <span className="mt-0.5 shrink-0 text-mint">
                <Icon name="check" size={16} />
              </span>
              {line}
            </li>
          ))}
        </ul>

        <div className="mt-7">
          <Button
            size="lg"
            full
            disabled={pseudo.trim().length < 2}
            onClick={() => store.requestAccess(pseudo.trim(), note.trim())}
          >
            Envoyer ma demande
          </Button>
        </div>
      </div>
    </>
  )
}

function Sent({ pseudo }: { pseudo: string }) {
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div className="anim-pop">
        <div className="hot-bg mx-auto grid size-20 place-items-center rounded-full text-white">
          <Icon name="check" size={34} />
        </div>
        <p className="title mt-7 text-[2rem]">C’est envoyé.</p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          Votre demande part au nom de <span className="font-bold text-bone">{pseudo}</span>.
          Vous serez prévenu dès qu’elle est acceptée — en général dans la journée.
        </p>
        <div className="mt-8">
          <ButtonLink href="/" size="lg" variant="outline">
            Retour
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
