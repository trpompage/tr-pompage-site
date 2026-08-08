'use client'

import { useState } from 'react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { useStore } from '@/lib/store'

/**
 * Porte d'entree.
 *
 * ATTENTION — cet ecran est une MAQUETTE. Une case a cocher declarative ne
 * satisfait aucune obligation legale : en France, la loi SREN impose depuis 2025
 * une verification d'age par un tiers certifie, en double anonymat (l'app ne voit
 * jamais l'identite, le verificateur ne voit jamais le service consulte).
 * En production, le bouton ci-dessous doit ouvrir le parcours du prestataire et
 * l'entree ne s'accorde que sur son jeton signe.
 */
export function AgeGate() {
  const { passGate } = useStore()
  const [exited, setExited] = useState(false)

  if (exited) {
    return (
      <div className="grid h-full place-items-center px-8 text-center">
        <div className="anim-pop">
          <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 text-faint">
            <Icon name="shield" size={22} />
          </div>
          <p className="mt-6 font-display text-[1.75rem] leading-tight text-bone">Accès refusé</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Ce service est strictement réservé aux personnes majeures.
          </p>
          <button
            onClick={() => setExited(false)}
            className="label mt-8 text-faint underline underline-offset-4 hover:text-muted"
          >
            Revenir
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative grid h-full grid-rows-[1fr_auto] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="anim-breathe absolute left-1/2 top-[26%] size-[520px] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,61,110,.55), rgba(255,138,61,.2) 52%, transparent 74%)',
          }}
        />
      </div>

      <div className="relative flex flex-col items-center justify-center px-8 text-center">
        <span className="label rounded-full border border-white/15 px-3 py-1.5 text-bone/70">18 +</span>
        <h1 className="mt-7 font-display text-[3.25rem] leading-[0.92] tracking-tight text-bone">
          Éphémère
        </h1>
        <p className="mt-5 max-w-[17rem] text-[0.9375rem] leading-relaxed text-muted">
          Un drop par jour. Il s’efface au bout de 24&nbsp;h. Rien n’est archivé.
        </p>
      </div>

      <div className="relative px-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
        <div className="hairline rounded-3xl bg-surface/70 p-5 backdrop-blur-xl">
          <p className="text-[0.8125rem] leading-relaxed text-muted">
            Cette application diffuse du contenu à caractère sexuel destiné à un public adulte.
            L’accès est interdit aux mineurs.
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white/[0.04] p-3 text-left">
            <span className="mt-0.5 text-gold">
              <Icon name="shield" size={15} />
            </span>
            <p className="text-[0.75rem] leading-relaxed text-faint">
              <span className="text-bone/80">Maquette.</span> En production, cette étape appelle un
              vérificateur d’âge certifié en double anonymat — l’app ne reçoit jamais votre identité.
            </p>
          </div>

          <div className="mt-5 grid gap-2.5">
            <Button size="lg" full onClick={passGate} iconRight="arrow">
              J’ai 18 ans ou plus
            </Button>
            <Button variant="ghost" size="sm" full onClick={() => setExited(true)}>
              Je suis mineur — quitter
            </Button>
          </div>
        </div>

        <p className="label mt-5 text-center text-faint/70">
          Conditions · Signalement · Retrait de contenu
        </p>
      </div>
    </div>
  )
}
