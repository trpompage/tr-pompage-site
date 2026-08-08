import type { ReactNode } from 'react'
import { DemoPanel } from '../demo/DemoPanel'

/**
 * Chrome de presentation.
 * Sur mobile l'app occupe tout l'ecran ; sur desktop elle est posee dans un
 * cadre 400x860 pour que la demo se lise a sa taille reelle.
 */
export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-void lg:grid lg:place-items-center lg:p-10">
      {/* Ambiance de fond, desktop uniquement */}
      <div aria-hidden className="pointer-events-none fixed inset-0 hidden overflow-hidden lg:block">
        <div
          className="anim-breathe absolute left-1/2 top-1/2 size-[900px] -translate-x-1/2 -translate-y-1/2 opacity-45"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,61,110,.34), rgba(255,138,61,.13) 55%, transparent 72%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            background:
              'radial-gradient(120% 80% at 50% 120%, rgba(168,85,247,.16), transparent 60%)',
          }}
        />
      </div>

      <div className="pointer-events-none fixed left-8 top-8 z-10 hidden select-none xl:block">
        <p className="font-display text-[1.75rem] leading-none text-bone/85">Éphémère</p>
        <p className="label mt-2 text-faint">Prototype · données fictives</p>
      </div>

      <div
        className={
          'relative isolate flex h-dvh w-full flex-col overflow-hidden bg-void ' +
          'lg:h-[860px] lg:w-[400px] lg:rounded-[2.75rem] lg:border lg:border-white/10 ' +
          'lg:shadow-[0_60px_140px_-40px_rgba(0,0,0,.95),0_0_0_10px_rgba(255,255,255,.02)]'
        }
      >
        {children}
      </div>

      <DemoPanel />
    </div>
  )
}
