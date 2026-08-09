'use client'

import { useState } from 'react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { useStore } from '@/lib/store'

/**
 * Porte d'entree.
 *
 * ATTENTION — MAQUETTE. Une case declarative ne satisfait aucune obligation
 * legale : en France, la loi SREN impose depuis 2025 une verification d'age par
 * un tiers certifie, en double anonymat (l'app ne voit jamais l'identite, le
 * verificateur ne voit jamais le service). En production, ce bouton ouvre le
 * parcours du prestataire et l'entree ne s'accorde que sur son jeton signe.
 */
export function AgeGate() {
  const { passGate } = useStore()
  const [exited, setExited] = useState(false)

  if (exited) {
    return (
      <div className="grid h-full place-items-center px-8 text-center">
        <div className="anim-pop">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
            <Icon name="shield" size={26} />
          </div>
          <p className="title mt-6 text-[1.75rem]">Accès refusé</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
            Ce service est réservé aux personnes majeures.
          </p>
          <button
            onClick={() => setExited(false)}
            className="label mt-8 text-faint underline underline-offset-4"
          >
            Revenir
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid h-full grid-rows-[1fr_auto] px-6">
      <div className="flex flex-col items-center justify-center text-center">
        <span className="hot-bg grid size-20 place-items-center rounded-full text-[1.75rem] font-extrabold text-white">
          18+
        </span>
        <h1 className="title mt-8 text-[3rem]">Éphémère</h1>
        <p className="mt-4 max-w-[17rem] text-[1.0625rem] leading-relaxed text-muted">
          Un drop par jour. Il s’efface au bout de 24 h. Rien n’est gardé.
        </p>
      </div>

      <div className="pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
        <p className="text-center text-[0.875rem] leading-relaxed text-muted">
          Contenu à caractère sexuel réservé aux adultes. Accès interdit aux mineurs.
        </p>

        <div className="mt-5 grid gap-2.5">
          <Button size="lg" full onClick={passGate}>
            J’ai 18 ans ou plus
          </Button>
          <Button variant="ghost" full onClick={() => setExited(true)}>
            Je suis mineur — quitter
          </Button>
        </div>

        <p className="mt-6 flex items-start gap-2 rounded-2xl bg-ink-2 px-4 py-3 text-[0.75rem] leading-relaxed text-faint">
          <span className="mt-0.5 shrink-0">
            <Icon name="shield" size={14} />
          </span>
          Maquette. En production, cette étape passe par un vérificateur d’âge certifié —
          l’app ne reçoit jamais votre identité.
        </p>
      </div>
    </div>
  )
}
