'use client'

import type { ReactNode } from 'react'
import { useStore } from '@/lib/store'
import { AgeGate } from './AgeGate'
import { BottomNav } from './BottomNav'

/**
 * Aiguillage d'entree : ecran d'attente tant que l'etat local n'est pas relu,
 * puis porte d'age, puis l'app. Le rendu serveur s'arrete au splash — c'est ce
 * qui garantit l'absence de divergence d'hydratation sur les compteurs.
 */
export function Gate({ children }: { children: ReactNode }) {
  const { ready, gatePassed } = useStore()

  if (!ready) return <Splash />
  if (!gatePassed) return <AgeGate />

  return (
    <div className="flex h-full min-h-0 flex-col">
      <main className="no-bar min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</main>
      <BottomNav />
    </div>
  )
}

function Splash() {
  return (
    <div className="grid h-full place-items-center">
      <div className="relative grid place-items-center">
        <div
          aria-hidden
          className="anim-breathe absolute size-64"
          style={{
            background: 'radial-gradient(closest-side, rgba(255,61,110,.4), transparent 70%)',
          }}
        />
        <p className="relative font-display text-3xl text-bone/40">Éphémère</p>
      </div>
    </div>
  )
}
