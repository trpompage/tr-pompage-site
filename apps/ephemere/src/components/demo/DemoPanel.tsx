'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Icon } from '../ui/Icon'
import { HOUR, euros } from '@/lib/format'
import type { Persona } from '@/lib/types'

const PERSONAS: { id: Persona; label: string; hint: string }[] = [
  { id: 'visitor', label: 'Visiteur', hint: 'Non abonné — tout est flouté' },
  { id: 'subscriber', label: 'Abonné', hint: 'Accès aux drops réservés' },
  { id: 'creator', label: 'Créateur', hint: 'Publication + statistiques' },
]

/**
 * Regie de demonstration — a supprimer avant toute mise en ligne.
 * Permet de basculer de role et d'avancer l'horloge pour voir les drops mourir.
 */
export function DemoPanel() {
  const store = useStore()
  const [open, setOpen] = useState(false)

  if (!store.ready) return null

  return (
    <div className="fixed bottom-24 right-3 z-50 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
      {open && (
        <div className="anim-pop hairline w-64 rounded-2xl bg-surface/95 p-4 shadow-2xl backdrop-blur-xl">
          <p className="label text-faint">Régie de démo</p>

          <div className="mt-3 grid gap-1">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => store.setPersona(p.id)}
                className={`rounded-xl px-3 py-2 text-left transition-colors ${
                  store.persona === p.id ? 'bg-white/[0.08] text-bone' : 'text-muted hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2 text-[0.8125rem] font-semibold">
                  {store.persona === p.id && <Icon name="check" size={13} className="text-ember" />}
                  {p.label}
                </span>
                <span className="mt-0.5 block text-[0.6875rem] leading-tight text-faint">{p.hint}</span>
              </button>
            ))}
          </div>

          {store.persona === 'subscriber' && (
            <p className="label mt-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-faint">
              Abonnement : {euros(store.amountCents)} / mois
            </p>
          )}

          <div className="my-3 h-px bg-white/[0.07]" />

          <p className="label text-faint">Horloge</p>
          <div className="mt-2 flex gap-1.5">
            {[1, 6, 12].map((h) => (
              <button
                key={h}
                onClick={() => store.fastForward(h * HOUR)}
                className="hairline flex-1 rounded-lg py-1.5 text-[0.75rem] font-semibold text-muted transition-colors hover:bg-white/[0.06] hover:text-bone"
              >
                +{h} h
              </button>
            ))}
          </div>
          {store.timeShifted && (
            <p className="label mt-2 text-ember">Horloge avancée — drops en fin de vie</p>
          )}

          <button
            onClick={store.reset}
            className="label mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 py-2 text-faint transition-colors hover:bg-white/[0.06] hover:text-bone"
          >
            <Icon name="trash" size={12} />
            Réinitialiser
          </button>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Régie de démonstration"
        className="hairline label flex items-center gap-1.5 rounded-full bg-surface/90 p-2.5 text-faint shadow-xl backdrop-blur-xl transition-colors hover:text-bone lg:px-3 lg:py-2"
      >
        <Icon name={open ? 'close' : 'settings'} size={13} />
        <span className="hidden lg:inline">Démo</span>
      </button>
    </div>
  )
}
