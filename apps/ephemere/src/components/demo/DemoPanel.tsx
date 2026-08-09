'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Icon } from '../ui/Icon'
import { HOUR, euros } from '@/lib/format'
import type { AccessState, Persona } from '@/lib/types'

/** Les cinq etapes du parcours, dans l'ordre ou un vrai utilisateur les traverse. */
const STEPS: { label: string; hint: string; persona: Persona; access: AccessState }[] = [
  { label: 'Arrivée', hint: 'Tout est flouté, il doit demander', persona: 'visitor', access: 'none' },
  { label: 'En attente', hint: 'Demande envoyée', persona: 'visitor', access: 'pending' },
  { label: 'Accepté', hint: 'Il peut choisir son montant', persona: 'visitor', access: 'approved' },
  { label: 'Abonné', hint: 'Accès complet + série', persona: 'subscriber', access: 'approved' },
  { label: 'Créateur', hint: 'Publication, demandes, revenus', persona: 'creator', access: 'approved' },
]

/**
 * Régie de démonstration — à retirer avant toute mise en ligne.
 * Elle rejoue le parcours d'entrée étape par étape et fait vieillir les drops.
 */
export function DemoPanel() {
  const store = useStore()
  const [open, setOpen] = useState(false)

  if (!store.ready) return null

  const current = STEPS.findIndex((s) => s.persona === store.persona && s.access === store.access)

  return (
    <div className="fixed bottom-24 right-3 z-50 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
      {open && (
        <div className="anim-pop w-64 rounded-2xl bg-ink-3 p-4 shadow-2xl">
          <p className="label text-faint">Où en est l’utilisateur</p>

          <div className="mt-3 grid gap-1">
            {STEPS.map((step, i) => (
              <button
                key={step.label}
                onClick={() => store.jumpTo(step.persona, step.access)}
                className={`flex items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                  i === current ? 'bg-white/10' : 'active:bg-white/5'
                }`}
              >
                <span
                  className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[0.5625rem] font-extrabold ${
                    i === current ? 'hot-bg text-white' : 'bg-white/10 text-faint'
                  }`}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.8125rem] font-bold">{step.label}</span>
                  <span className="block text-[0.6875rem] leading-tight text-faint">{step.hint}</span>
                </span>
              </button>
            ))}
          </div>

          {store.persona === 'subscriber' && (
            <p className="label mt-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-faint">
              Abonnement : {euros(store.amountCents)} / mois
            </p>
          )}

          <div className="my-3 h-px bg-white/10" />

          <p className="label text-faint">Faire vieillir les drops</p>
          <div className="mt-2 flex gap-1.5">
            {[1, 6, 12].map((h) => (
              <button
                key={h}
                onClick={() => store.fastForward(h * HOUR)}
                className="flex-1 rounded-lg bg-white/5 py-2 text-[0.75rem] font-bold text-muted active:bg-white/10"
              >
                +{h} h
              </button>
            ))}
          </div>
          {store.timeShifted && <p className="label mt-2 text-hot">Horloge avancée</p>}

          <button
            onClick={store.reset}
            className="label mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2.5 text-faint active:bg-white/5"
          >
            <Icon name="trash" size={13} />
            Tout réinitialiser
          </button>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Régie de démonstration"
        className="label flex items-center gap-1.5 rounded-full bg-ink-3 p-3 text-faint shadow-xl lg:px-3.5 lg:py-2.5"
      >
        <Icon name={open ? 'close' : 'settings'} size={14} />
        <span className="hidden lg:inline">Démo</span>
      </button>
    </div>
  )
}
